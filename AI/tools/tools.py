from ipwhois import IPWhois
from fastapi import HTTPException
from phonenumbers import geocoder, carrier, timezone
import requests
import socket
import re
import json
import ipaddress
import dns.resolver
import phonenumbers

from bs4 import BeautifulSoup
from urllib.parse import urljoin, urlparse, urldefrag
from collections import deque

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

    data=json.loads(result.stdout)
    fraud_verdict = data.get("fraud_verdict", 0)
    fraud_probability = data.get("fraud_probability", "Unknown")
    verdict_confidence = data.get("verdict_confidence", "Unknown")
    top_reasons = data.get("top_reasons", [])
    top_reasons= ", ".join(top_reasons) if top_reasons else "None"

    return f"Fraud Probability: {fraud_probability} Verdict Confidence: {verdict_confidence} Top Reasons: {top_reasons} fraud_verdict: {fraud_verdict}"
    





def IPdetect(ip_address: str):
    try:
        obj = IPWhois(ip_address)
        results = obj.lookup_rdap()
        return f'''ip: {ip_address} , asn: {results.get('asn')} , asn_description: {results.get('asn_description')} , country: {results.get('asn_country_code')} , network_name: {results.get('network', {}).get('name')}'''
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid IP or lookup failed: {str(e)}")
  


def PhoneDetect(number: str, default_region: str):

    try:
        parsed_number = phonenumbers.parse(number, default_region)
        if not phonenumbers.is_valid_number(parsed_number):
            raise HTTPException(status_code=400, detail="Invalid phone number")

        return (
        f"Phone Number: {phonenumbers.format_number(parsed_number, phonenumbers.PhoneNumberFormat.INTERNATIONAL)}\n"
        f"Valid: Yes\n"
        f"Region: {geocoder.description_for_number(parsed_number, 'en')}\n"
        f"Carrier: {carrier.name_for_number(parsed_number, 'en')}\n"
        f"Timezones: {', '.join(timezone.time_zones_for_number(parsed_number))}"
        )
    except phonenumbers.NumberParseException as e:
        raise HTTPException(status_code=400, detail=f"Parse error: {str(e)}")

'''
print("Link Detection Result:")
print(LinkDetect("https://example.com/login"))
print("IP Detection Result:")
print(IPdetect("104.237.160.0"))
print("Phone Detection Result:")
print(PhoneDetect("+919876543210", "IN"))
'''

def format_items(items, detector):
    if not items:
        return "None"
    return "\n".join(f"  - {item}: {detector(item)}" for item in items)




def scan_website(start_url, max_pages=50):

    if not start_url.startswith(("http://", "https://")):
        start_url = "https://" + start_url

    domain = urlparse(start_url).hostname

    session = requests.Session()
    session.headers.update({
        "User-Agent": "Mozilla/5.0 (compatible; OSINTScanner/1.0)"
    })

    queue = deque([start_url])
    visited = set()

    internal_links = set()
    external_links = set()
    phone_numbers = set()
    page_ips = set()

    while queue and len(visited) < max_pages:

        url = urldefrag(queue.popleft())[0]

        if url in visited:
            continue

        visited.add(url)

        try:
            response = session.get(
                url,
                timeout=10,
                allow_redirects=True
            )

            if "text/html" not in response.headers.get(
                "Content-Type", ""
            ):
                continue

            soup = BeautifulSoup(response.text, "html.parser")

            # Extract visible text
            text = soup.get_text(" ", strip=True)

            # Extract links
            for tag in soup.find_all("a", href=True):

                link = urljoin(response.url, tag["href"])
                link = urldefrag(link)[0]

                parsed = urlparse(link)

                if parsed.scheme not in ("http", "https"):
                    continue

                if parsed.hostname == domain:
                    internal_links.add(link)

                    if link not in visited:
                        queue.append(link)
                else:
                    external_links.add(link)

            # Extract phone numbers
            for match in phonenumbers.PhoneNumberMatcher(
                text, "IN"
            ):
                phone = phonenumbers.format_number(
                    match.number,
                    phonenumbers.PhoneNumberFormat.E164
                )
                phone_numbers.add(phone)

            # Extract phone numbers from tel: links
            for tag in soup.find_all("a", href=True):
                href = tag["href"]

                if href.startswith("tel:"):
                    phone_numbers.add(href[4:])

            # Extract IPv4 addresses from visible text
            for candidate in re.findall(
                r"\b(?:\d{1,3}\.){3}\d{1,3}\b", text
            ):
                try:
                    ip = ipaddress.ip_address(candidate)

                    if ip.version == 4:
                        page_ips.add(str(ip))
                except ValueError:
                    pass

        except requests.RequestException as error:
            print("Failed:", url, error)

    # DNS information
    dns_records = {}

    for record in ["A", "AAAA", "MX", "NS", "TXT"]:
        try:
            answers = dns.resolver.resolve(domain, record)

            dns_records[record] = [
                answer.to_text() for answer in answers
            ]

        except Exception:
            dns_records[record] = []

    results = {
        "domain": domain,
        "pages_scanned": len(visited),
        "internal_links": sorted(internal_links),
        "external_links": sorted(external_links),
        "phone_numbers": sorted(phone_numbers),
        "ip_addresses_in_pages": sorted(page_ips),
        "dns_records": dns_records
    }



    return f"""Domain: {domain}

External Links:
{format_items(external_links, lambda x: LinkDetect(x).strip())}

Phone Numbers:
{format_items(phone_numbers, PhoneDetect)}

IP Addresses:
{format_items(page_ips, IPdetect)}"""


print("Website Scan Result:")
print(scan_website("https://github.com/VinshMachado/FinTechAloy", max_pages=10))