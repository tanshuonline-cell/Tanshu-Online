// Cloudflare Pages Function: /api/video/catalog
// Purpose: Public endpoint returning active video courses and tutorials for customers

interface Env {
  DB?: any;
  [key: string]: any;
}

const corsHeaders: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Content-Type': 'application/json',
};

export async function onRequestGet(context: { request: Request; env: Env }): Promise<Response> {
  const { env } = context;

  if (!env.DB) {
    console.error('Video catalog: D1 binding "DB" is missing in this Pages runtime.');
    return new Response(JSON.stringify({
      success: false,
      errorCode: 'D1_BINDING_MISSING',
      message: 'Video catalog database is not connected in this deployment.',
    }), { status: 503, headers: corsHeaders });
  }

  try {
    const { results } = await env.DB.prepare(
      'SELECT * FROM videos WHERE is_active = 1 ORDER BY created_at DESC'
    ).all();

    // Public catalog allowlist: exactly the four paid videos approved for the live catalog.
    // All other active database rows remain hidden from the public API.
    const publicPremiumVideoIds = new Set(['video_1796641398903', 'video_1796640844593', 'video_1796639402468', 'video_1793562264012']);

    const promotionalPrices: Record<string, number> = {
      'video_1793562264012': 49,
      'video_1793576406875': 99,
      'video_1793570249064': 199,
      'video_1793569224346': 299,
    };

    // Keep the four public premium video detail pages English-only without
    // changing the underlying D1 records or any payment/access data.
    const englishVideoContent: Record<string, { description: string; topics: string[] }> = {
      'video_1793562264012': {
        description: 'This video provides practical guidance on updating or correcting father-name details in an Aadhaar Card. It explains the application process, important UIDAI guidelines, supporting documents, and essential precautions to review before applying. It is intended for Aadhaar holders, CSC operators, VLEs, and online service center professionals. This is educational guidance only; approval depends on UIDAI rules and document verification, and successful updating is not guaranteed.',
        topics: [
          'Introduction to Aadhaar Card Update',
          "Understanding Father's Name Related Details in Aadhaar",
          "How to Make Corrections in Father's Name Related Information",
          'Understanding Aadhaar Address Update',
          'Step-by-Step Explanation of the Address Update Process',
          'How to Understand and Follow the Update Procedure',
          'Important Information to Know Before Making Changes',
          'Complete Educational Guide to Aadhaar Name and Address Updates',
        ],
      },
      'video_1793576406875': {
        description: 'This premium masterclass explains the documents required to update father-name details in an Aadhaar Card. It covers different document types, practical examples, correct document formats, and the application process. Examples are presented with care to protect personal information. The tutorial is designed to help viewers understand documentation requirements and the overall process.',
        topics: [
          'Introduction to Aadhaar Father Name Update',
          'Complete Document List and Requirements',
          'Detailed Explanation of Different Document Types',
          'Practical Examples of Required Documents',
          'Understanding Document Formats and Appearance',
          'How to Identify Relevant Documents',
          'Important Document Guidelines',
          'Understanding Document Submission Requirements',
          'Step-by-Step Application Process',
          'Important Points to Remember Before Applying',
          'Complete Documentation and Application Guidance',
        ],
      },
      'video_1793570249064': {
        description: 'This premium masterclass provides a complete guide to Aadhaar C/O, S/O, D/O, and W/O options. Learn what each option means, how it is used in Aadhaar address details, the supporting documents that may be required, and the key precautions to consider before applying. The lesson also explains the application process and common mistakes. This video is for educational and informational purposes only.',
        topics: [
          'Introduction to Aadhaar Father Name Update',
          'Understanding C/O (Care Of)',
          'Understanding S/O (Son Of)',
          'Understanding D/O (Daughter Of)',
          'Understanding W/O (Wife Of)',
          'Difference Between C/O, S/O, D/O and W/O',
          'Aadhaar Address Details Explained',
          'Understanding Father Name Related Details',
          'Required Supporting Documents',
          'How to Prepare for the Application',
          'Application Process Using C/O',
          'Application Process Using S/O',
          'Important Precautions When Applying',
          'Common Application Mistakes',
          'Step-by-Step Application Guidance',
          'Important UIDAI Rules and Verification',
        ],
      },
      'video_1793569224346': {
        description: 'Learn the educational application process for Aadhaar C/O, S/O, and D/O updates. This guide explains the available update options, how to prepare and submit an update request, expected processing timelines, how to check request status, and important UIDAI guidelines and precautions. It is designed for applicants and online service professionals seeking clear process guidance. This video is for educational and informational purposes only.',
        topics: [
          'Introduction to Aadhaar Father Name Update',
          'Understanding C/O, S/O and D/O update options',
          'Step-by-step application guidance',
          'How to apply and submit an update request',
          'Expected processing time and status checking',
          'Important UIDAI guidelines and precautions',
          'Common application mistakes to avoid',
        ],
      },
    };

    const formatted = (results || []).filter((row: any) => publicPremiumVideoIds.has(String(row.id))).map((row: any) => ({
      id: row.id,
      title: row.title,
      duration: row.duration,
      category: row.category,
      instructor: row.instructor,
      description: englishVideoContent[row.id]?.description || row.description,
      topics: englishVideoContent[row.id]?.topics || (() => {
        try {
          return JSON.parse(row.topics_json);
        } catch {
          return [];
        }
      })(),
      videoId: row.id,
      accessType: row.access_type,
      isPremium: Boolean(row.is_premium),
      price: Number(row.price) === 599 || Number(row.price) === 549 ? 399 : Number(row.price) === 499 ? 299 : Number(row.price) === 249 ? 199 : (Object.prototype.hasOwnProperty.call(promotionalPrices, row.id)
        ? promotionalPrices[row.id]
        : Number(row.price) || 0),
      originalPrice: String(row.id) === 'video_1796641398903' ? 249 : Number(row.price) === 599 || Number(row.price) === 549 ? 549 : Number(row.price) === 499 ? 499 : Number(row.price) === 249 ? 249 : null,
      currency: row.currency || 'INR',
      streamVideoId: row.stream_video_id || '',
      youtubeUrl: row.youtube_url || undefined,
      level: row.level || 'Beginner',
      thumbnailUrl: row.thumbnail_url || undefined,
      isActive: Boolean(row.is_active),
    }));

    return new Response(JSON.stringify({ success: true, videos: formatted }), {
      status: 200,
      headers: corsHeaders,
    });
  } catch (err: any) {
    console.error('D1 catalog fetch error:', err);
    return new Response(JSON.stringify({
      success: false,
      errorCode: 'D1_QUERY_FAILED',
      message: 'Video catalog could not read the database. Check the Pages D1 binding and database schema.',
    }), { status: 500, headers: corsHeaders });
  }
}

export async function onRequestOptions(): Promise<Response> {
  return new Response(null, {
    status: 204,
    headers: corsHeaders,
  });
}
