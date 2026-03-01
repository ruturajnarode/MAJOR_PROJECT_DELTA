(() => {
  const mapElement = document.getElementById('listing-map');
  if (!mapElement) {
    return;
  }

  const token = mapElement.dataset.mapToken;
  const location = mapElement.dataset.location;
  const country = mapElement.dataset.country;
  const lng = Number.parseFloat(mapElement.dataset.lng);
  const lat = Number.parseFloat(mapElement.dataset.lat);
  const hasStoredCoordinates = Number.isFinite(lng) && Number.isFinite(lat);

  if (!token || typeof mapboxgl === 'undefined') {
    mapElement.innerHTML = '<p class="map-fallback">Map is unavailable for this listing.</p>';
    return;
  }

  const place = `${location}, ${country}`;
  const renderMap = (centerLng, centerLat) => {
    mapboxgl.accessToken = token;

    const map = new mapboxgl.Map({
      container: 'listing-map',
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [centerLng, centerLat],
      zoom: 10,
    });

    map.addControl(new mapboxgl.NavigationControl());

    new mapboxgl.Marker({ color: '#ff385c' })
      .setLngLat([centerLng, centerLat])
      .setPopup(new mapboxgl.Popup({ offset: 25 }).setText(place))
      .addTo(map);
  };

  if (hasStoredCoordinates) {
    renderMap(lng, lat);
    return;
  }

  if (!location || !country) {
    mapElement.innerHTML = '<p class="map-fallback">Map location not found.</p>';
    return;
  }

  const geocodeUrl = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(place)}.json?limit=1&access_token=${encodeURIComponent(token)}`;

  fetch(geocodeUrl)
    .then((response) => response.json())
    .then((data) => {
      const firstFeature = data?.features?.[0];
      if (!firstFeature || !firstFeature.center) {
        mapElement.innerHTML = '<p class="map-fallback">Map location not found.</p>';
        return;
      }

      const [lng, lat] = firstFeature.center;
      renderMap(lng, lat);
    })
    .catch(() => {
      mapElement.innerHTML = '<p class="map-fallback">Unable to load map right now.</p>';
    });
})();
