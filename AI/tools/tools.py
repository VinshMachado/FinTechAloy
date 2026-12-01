from ipwhois import IPWhois
from fastapi import HTTPException
from phonenumbers import geocoder, carrier, timezone


import subprocess
import json

import phonenumbers

def LinkDetect(url):

    result = subprocess.run(
        [
            "fraudurl",
            "--url", url,
            "--quiet"
        ],
        capture_output=True,
        text=True
    )

    if result.returncode != 0:
        return {"error": result.stderr}

    return json.loads(result.stdout)





def IPdetect(ip_address: str):
    try:
        obj = IPWhois(ip_address)
        results = obj.lookup_rdap()
        return {
            "ip": ip_address,
            "asn": results.get("asn"),
            "asn_description": results.get("asn_description"),
            "country": results.get("asn_country_code"),
            "network_name": results.get("network", {}).get("name"),
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid IP or lookup failed: {str(e)}")
  


def PhoneDetect(number: str, default_region: str):

    try:
        parsed_number = phonenumbers.parse(number, default_region)
        if not phonenumbers.is_valid_number(parsed_number):
            raise HTTPException(status_code=400, detail="Invalid phone number")

        return {
            "formatted": phonenumbers.format_number(
                parsed_number, phonenumbers.PhoneNumberFormat.INTERNATIONAL
            ),
            "valid": True,
            "region": geocoder.description_for_number(parsed_number, "en"),
            "carrier": carrier.name_for_number(parsed_number, "en"),
            "timezones": timezone.time_zones_for_number(parsed_number),
        }
    except phonenumbers.NumberParseException as e:
        raise HTTPException(status_code=400, detail=f"Parse error: {str(e)}")


print("Link Detection Result:")
print(LinkDetect("https://example.com/login"))
print("IP Detection Result:")
print(IPdetect("104.237.160.0"))
print("Phone Detection Result:")
print(PhoneDetect("+919876543210", "IN"))