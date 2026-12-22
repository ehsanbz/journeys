# Journeys

[Open the atlas](https://ehsanbz.github.io/journeys/)

Select a cluster to narrow the timeline. Select a journey to see its stops. World view clears filters and fits all recorded destinations.

Dates marked ≈ are estimates, sometimes based on the date of a travel note. Locations represent cities or regions, not GPS tracks. Counts describe archive entries, which may include outings within a longer trip. A marker counts distinct entries in its area. A multi-stop journey can appear at several markers.

## Updating the atlas

Edit trips.js in newest-first order. Use 0 for an unknown year. Match country names to Natural Earth. Use only public summaries and approximate locations. Push to main to publish through GitHub Pages.

Preview with a local static HTTP server, for example `python -m http.server 8000`.

## Credits

The site uses [Leaflet](https://leafletjs.com/), [TopoJSON Client](https://github.com/topojson/topojson-client) and [World Atlas](https://github.com/topojson/world-atlas) with public-domain [Natural Earth](https://www.naturalearthdata.com/) country boundaries. Licenses are in vendor/. No map keys or external tile requests are needed.

## Year colors

Each year has a matching timeline dot and map color. Select a year in the color guide to filter the map and timeline. Select it again to see all years. Multicolor rings show the years represented in a cluster, with one segment per year. The number inside counts journeys.

## Unique destinations

Select Unique destinations in the header to explore the current results by year and country. A place is identified by its name and country. Each place counts once per year and once in the overall total.

Count each itinerary once. Exclude flight connections from destination markers and journey totals.
