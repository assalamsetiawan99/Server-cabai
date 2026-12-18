export default {
  async fetch(request, env) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    if (request.method !== "POST") {
      return new Response("Gunakan metode POST", { status: 405, headers: corsHeaders });
    }

    try {
      const body = await request.json();
      const pertanyaanUser = body.prompt;

      if (!pertanyaanUser) {
        return new Response(JSON.stringify({ error: "Pertanyaan kosong" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      }

      const googleUrl = "https://googleapis.com";
      
      const googleResponse = await fetch(googleUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: pertanyaanUser }] }]
        })
      });

      const data = await googleResponse.json();
      return new Response(JSON.stringify(data), {
        status: googleResponse.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });

    } catch (err) {
      return new Response(JSON.stringify({ error: err.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }
  }
};
