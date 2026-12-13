"""Constants for the Vinyl Library integration."""

from datetime import timedelta

DOMAIN = "vinyl_library"

CONF_API_TOKEN = "api_token"
CONF_USERNAME = "username"
CONF_GROUP = "group"
CONF_FORMATS = (
    "formats"  # the options form field: the formats used (the option stores those left out)
)
CONF_FORMATS_OFF = "formats_off"  # the Discogs formats (Vinyl, CD...) this Account leaves out

UPDATE_INTERVAL = timedelta(hours=6)
