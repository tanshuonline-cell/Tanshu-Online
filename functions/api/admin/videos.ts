// Cloudflare Pages Function: /api/admin/videos
// Purpose: Secure admin CRUD management for video catalog (free & premium)

interface Env {
  DB?: any;
  ADMIN_SECRET_TOKEN?: string;
  [key: string]: any;
}

async function createHmac(payload: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function verifyAdmin(request: Request, env: Env): Promise<boolean> {
  const signingKey = env.ADMIN_SECRET_TOKEN;
  if (!signingKey || signingKey.includes('YOUR_')) return false;

  const authHeader = request.headers.get('Authorization') || '';
  const bearerToken = authHeader.replace(/^Bearer\s+/i, '').trim();
  const cookieHeader = request.headers.get('Cookie') || '';
  const cookieMatch = cookieHeader.match(/tanshu_admin_session=([^;]+)/);
  const token = bearerToken || (cookieMatch ? cookieMatch[1] : undefined);

  if (!token || !token.includes('.')) return false;

  try {
    const [b64, sig] = token.split('.');
    const expected = await createHmac(b64, signingKey);
    if (expected === sig) {
      const payload = JSON.parse(atob(b64));
      return !payload.exp || payload.exp > Date.now();
    }
  } catch {
    return false;
  }
  return false;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-admin-token',
  'Content-Type': 'application/json',
};

// GET: Retrieve all videos with access metrics for admin dashboard
export async function onRequestGet(context: { request: Request; env: Env }): Promise<Response> {
  const { request, env } = context;

  const isAuth = await verifyAdmin(request, env);
  if (!isAuth) {
    return new Response(JSON.stringify({ error: 'Unauthorized admin access.' }), {
      status: 401,
      headers: corsHeaders,
    });
  }

  if (!env.DB) {
    return new Response(JSON.stringify({ success: false, error: 'D1_BINDING_MISSING: Video database is not connected.' }), {
      status: 503,
      headers: corsHeaders,
    });
  }

  try {
    const { results } = await env.DB.prepare(
      `SELECT v.*, 
       (SELECT COUNT(*) FROM customer_video_access a WHERE a.video_id = v.id AND a.is_revoked = 0) as active_subscribers_count
       FROM videos v ORDER BY created_at DESC`
    ).all();

    // Keep the database's original snake_case fields intact, while also exposing
    // the camelCase fields consumed by the Admin Dashboard. This is read-only
    // response formatting; it does not modify video records or payment/access data.
    const adminVideos = (results || []).map((row: any) => ({
      ...row,
      accessType: row.access_type,
      isPremium: Boolean(row.is_premium),
      price: Number(row.price) || 0,
      currency: row.currency || 'INR',
      streamVideoId: row.stream_video_id || '',
      youtubeUrl: row.youtube_url || undefined,
      thumbnailUrl: row.thumbnail_url || undefined,
      isActive: Boolean(row.is_active),
      targetAudience: row.target_audience || '',
    }));

    return new Response(JSON.stringify({ success: true, videos: adminVideos }), {
      status: 200,
      headers: corsHeaders,
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ success: false, error: err.message }), {
      status: 500,
      headers: corsHeaders,
    });
  }
}

// POST: Create or Update a video
export async function onRequestPost(context: { request: Request; env: Env }): Promise<Response> {
  const { request, env } = context;

  const isAuth = await verifyAdmin(request, env);
  if (!isAuth) {
    return new Response(JSON.stringify({ error: 'Unauthorized admin access.' }), {
      status: 401,
      headers: corsHeaders,
    });
  }

  if (!env.DB) {
    return new Response(JSON.stringify({ success: false, error: 'D1_BINDING_MISSING: Video database is not connected.' }), {
      status: 503,
      headers: corsHeaders,
    });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const {
      id,
      title,
      duration,
      category,
      instructor,
      description,
      topics,
      targetAudience,
      accessType,
      isPremium,
      price,
      currency,
      streamVideoId,
      youtubeUrl,
      level,
      thumbnailUrl,
      isActive,
    } = body as any;

    if (!title || !category || !instructor) {
      return new Response(
        JSON.stringify({ success: false, error: 'Title, category and instructor are required.' }),
        { status: 400, headers: corsHeaders }
      );
    }

    const videoId = id || `vid_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const finalAccessType = accessType || (isPremium ? 'premium' : 'free');
    const finalIsPremium = finalAccessType === 'premium' ? 1 : 0;
    const finalPrice = finalIsPremium ? Math.max(0, Math.floor(Number(price) || 0)) : 0;
    const topicsJson = JSON.stringify(Array.isArray(topics) ? topics : []);
    const isAct = isActive === false ? 0 : 1;

    // Premium playback must have one valid source: a genuine Stream UID or a YouTube video URL.
    if (finalIsPremium === 1 && isAct === 1) {
      const cleanStreamId = typeof streamVideoId === 'string' ? streamVideoId.trim() : '';
      const cleanYoutubeUrl = typeof youtubeUrl === 'string' ? youtubeUrl.trim() : '';
      const validStreamId = Boolean(cleanStreamId) && !cleanStreamId.startsWith('cf_stream_') && !cleanStreamId.startsWith('mock_') && !cleanStreamId.startsWith('stream-');
      let validYoutubeUrl = false;
      if (cleanYoutubeUrl) {
        try {
          const parsed = new URL(cleanYoutubeUrl);
          const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
          const id = host === 'youtu.be'
            ? parsed.pathname.split('/').filter(Boolean)[0]
            : (parsed.searchParams.get('v') || parsed.pathname.match(/\/(?:embed|shorts|live)\/([\w-]{11})/)?.[1]);
          validYoutubeUrl = ['youtube.com', 'youtube-nocookie.com', 'youtu.be'].includes(host) && Boolean(id && /^[\w-]{11}$/.test(id));
        } catch { validYoutubeUrl = false; }
      }
      if ((!validStreamId && !validYoutubeUrl) || (cleanStreamId && !validStreamId)) {
        return new Response(
          JSON.stringify({
            success: false,
            error: 'An active Premium video needs either a genuine Cloudflare Stream UID or a valid YouTube video URL. Placeholder Stream IDs are not accepted.',
          }),
          { status: 400, headers: corsHeaders }
        );
      }
    }

    if (env.DB) {
      await env.DB.prepare(
        `INSERT INTO videos (
           id, title, duration, category, instructor, description, topics_json, target_audience,
           access_type, is_premium, price, currency, stream_video_id, youtube_url,
           level, thumbnail_url, is_active, updated_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
         ON CONFLICT(id) DO UPDATE SET
           title = excluded.title,
           duration = excluded.duration,
           category = excluded.category,
           instructor = excluded.instructor,
           description = excluded.description,
           topics_json = excluded.topics_json,
           target_audience = excluded.target_audience,
           access_type = excluded.access_type,
           is_premium = excluded.is_premium,
           price = excluded.price,
           currency = excluded.currency,
           stream_video_id = excluded.stream_video_id,
           youtube_url = excluded.youtube_url,
           level = excluded.level,
           thumbnail_url = excluded.thumbnail_url,
           is_active = excluded.is_active,
           updated_at = CURRENT_TIMESTAMP`
      )
        .bind(
          videoId,
          title,
          duration || '10 min',
          category,
          instructor,
          description || '',
          topicsJson,
          typeof targetAudience === 'string' ? targetAudience.trim() : '',
          finalAccessType,
          finalIsPremium,
          finalPrice,
          currency || 'INR',
          streamVideoId || null,
          youtubeUrl || null,
          level || 'Beginner',
          thumbnailUrl || null,
          isActive === false ? 0 : 1
        )
        .run();
    }

    return new Response(
      JSON.stringify({
        success: true,
        videoId,
        message: 'Video saved successfully in catalog.',
      }),
      { status: 200, headers: corsHeaders }
    );
  } catch (err: any) {
    return new Response(JSON.stringify({ success: false, error: err.message }), {
      status: 500,
      headers: corsHeaders,
    });
  }
}

// DELETE: Deactivate video
export async function onRequestDelete(context: { request: Request; env: Env }): Promise<Response> {
  const { request, env } = context;

  const isAuth = await verifyAdmin(request, env);
  if (!isAuth) {
    return new Response(JSON.stringify({ error: 'Unauthorized admin access.' }), {
      status: 401,
      headers: corsHeaders,
    });
  }

  if (!env.DB) {
    return new Response(JSON.stringify({ success: false, error: 'D1_BINDING_MISSING: Video database is not connected.' }), {
      status: 503,
      headers: corsHeaders,
    });
  }

  const url = new URL(request.url);
  const videoId = url.searchParams.get('id');

  if (!videoId) {
    return new Response(JSON.stringify({ error: 'Video ID parameter is required.' }), {
      status: 400,
      headers: corsHeaders,
    });
  }

  if (env.DB) {
    try {
      await env.DB.prepare('UPDATE videos SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
        .bind(videoId)
        .run();
    } catch (err: any) {
      return new Response(JSON.stringify({ success: false, error: err.message }), {
        status: 500,
        headers: corsHeaders,
      });
    }
  }

  return new Response(
    JSON.stringify({ success: true, message: `Video ${videoId} deactivated successfully.` }),
    { status: 200, headers: corsHeaders }
  );
}

export async function onRequestOptions(): Promise<Response> {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-admin-token',
    },
  });
}
