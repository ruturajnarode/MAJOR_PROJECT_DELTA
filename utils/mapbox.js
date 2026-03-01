const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');

const mapToken = process.env.MAPBOX_TOKEN || process.env.MAP_TOKEN;
const geocoder = mapToken ? mbxGeocoding({ accessToken: mapToken }) : null;

const geocodeLocation = async (location, country) => {
  if (!location || !country || !geocoder) {
    return null;
  }

  const query = `${location}, ${country}`;
  const response = await geocoder
    .forwardGeocode({
      query,
      limit: 1,
    })
    .send();

  const feature = response.body?.features?.[0];
  if (!feature?.geometry?.coordinates?.length) {
    return null;
  }

  return {
    type: 'Point',
    coordinates: feature.geometry.coordinates,
  };
};

module.exports = {
  mapToken,
  geocodeLocation,
};
