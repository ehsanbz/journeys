# Journeys

[Open the atlas](https://ehsanbz.github.io/journeys/)

Select a cluster to narrow the timeline. Select a journey to see its stops. World view clears filters and fits all recorded destinations.

Dates marked ≈ are estimates, sometimes based on the date of a travel note. Locations represent cities or regions, not GPS tracks. Counts describe archive entries, which may include outings within a longer trip. A marker counts distinct entries in its area. A multi-stop journey can appear at several markers.

## Updating the atlas

Edit trips.js in newest-first order. Use 0 for an unknown year. Match country names to Natural Earth. Use only public summaries and approximate locations. Push to main to publish through GitHub Pages.

Preview with a local static HTTP server, for example `python -m http.server 8000`.

## Credits

The site uses [Leaflet](https://leafletjs.com/), [TopoJSON Client](https://github.com/topojson/topojson-client) and [World Atlas](https://github.com/topojson/world-atlas) with public-domain [Natural Earth](https://www.naturalearthdata.com/) country boundaries. Licenses are in vendor/. No map keys or external tile requests are needed.

## Evidence and totals

The header counts documented journeys, countries and places only. Unconfirmed records appear in the timeline for historical coverage and can be hidden with **Documented only**. They include past bookings and travel plans without evidence of completion. Slate markers indicate groups containing only unconfirmed records. Mixed groups include both types. The map highlights countries with a documented destination in gold. Countries with only unconfirmed records appear in gray. Routine transit connections are generally omitted.

Multi-city trips are grouped when supported by the archive. Future itineraries and private source links are excluded. Append "unconfirmed" after the note field for an unverified record.
