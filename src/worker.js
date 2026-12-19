// Static assets handle game requests. Only this opt-in lookup needs the edge.
export default {
  async fetch(request) {
    if (new URL(request.url).pathname !== "/congress-location.json")
      return new Response(null, { status: 404 });
    if (request.method !== "GET")
      return new Response(null, { status: 405, headers: { Allow: "GET" } });

    const { country, regionCode, postalCode } = request.cf ?? {};
    const hint = {};
    if (country === "US") {
      if (/^[A-Z]{2}$/.test(regionCode)) hint.state = regionCode;
      if (/^[0-9]{5}$/.test(postalCode)) hint.zip = postalCode;
    } else if (country && country !== "XX" && country !== "T1") {
      hint.outsideUS = true;
    }
    return Response.json(hint, {
      headers: { "Cache-Control": "private, no-store" },
    });
  },
};
