---
title: A practical checklist for a suspicious login
date: 2026-11-30
summary: A small investigation workflow, with a protected example showing how to record
  evidence.
tags:
- cyber
- security
- test
encryption: partial
---

A single unfamiliar login alert is a starting point, not a conclusion. Before resetting everything, record what the alert actually says and check whether it matches a known device or a legitimate travel event.

## First questions

1. **What account and time?** Note the account identifier, exact timestamp, time zone, and source of the alert.
2. **What was the outcome?** A successful session matters differently from a failed password attempt.
3. **What changed afterward?** Look for new devices, recovery methods, forwarding rules, or token grants.
4. **What evidence can you preserve?** Export relevant logs before short retention windows expire.

If the session is unexplained, revoke active sessions, rotate credentials, check MFA enrollment, and follow the organization's incident process. Avoid sharing raw logs in a public post: they can contain addresses, device details, or tokens.


[[encrypted:eyJ2IjoxLCJhbGciOiJBRVMtR0NNIiwia2RmIjoiUEJLREYyLVNIQTI1NiIsIml0ZXIiOjIwMDAwMCwic2FsdCI6Im5LTUpOeVJnbEJNTWZQZ04wYzZuQmciLCJub25jZSI6Ik96TnNMNm5XdDVDQ0Juak8iLCJjaXBoZXJ0ZXh0IjoiZkxCZ3hLWmNXek1qWF9qN1F6TjhwYWJXSkVuN05Eam9jX09icU9OR3FQZmxkaWZiTENJNEZDY3BGclZaWG94OHVKVVNJel93aHh4M3IxdDh5SUYwVFBTY1loMVhvWVVaNXdrTnpMUnJEc3p6al9Oek9pVklyV0ZNZDRIM0NMR2tUemtONDkzSGpHamhjMVpXV3l1V19YVWc5TVNCS21GVEItc3l1cXlmTjZZNWZIQmNnb2lvYzRLMHNJT1BiOGoyX2xfMWZzcFd2WDFtLWNQamZ5azl4b2ZPRG9jRFdjd0t6MTBLZG55LVktaG56RmwwNDhzNFItQXhkalpqMUVUbnJQZUlJX1llREZPZ3Mwb0Y5ZGxJZDEzOXliNGd6S3Q5TXA3b2VZVXpMTU9GdHIyVjQzX1B0YjdMYWlKUkw1cGlTWkM1WkN6SkRDUm1qNjEtM0xEcVRWNHh5ZFRhcE9hTHpsUVJOUVZnVWI5X1lMQmEtN285ZHJVekR0RU5qdXc5a1hoVEpnYWx4UUJKY1JyUWYxaGplQkFkN3BPRnB3RmxrcmdGTjZORmRoc1B3aWRZTGh4V1I1WFJzVTlQWTF3ck1aZnN4Y2VqN1dPTmFad1RGZzBQekxrcXE1YXVQd0kxZENYWnRjcEhOV2FGTXI4aXVpTjMxOEZDMEh5TWRfLThrSGp4eFpzLWIzZnVYM3R3OEszVHBpUk9TdGcyb1VzeklPNE5LTmJKQnpZWVZlQUxiMEJGVmI4eGZLVV9Dc0d1MmNLSUZfSVU0YVBiR2lKR0ZKVmdaNk1JWTVQTVVLYWhiREhzVVc2UDUzNUhEQzQ4Tks3TDU5ZFE0WUtTbHptVWxYZjFYNWUxRnZpY2NQTXVxd2FBa3U3emdVN2pCV2VFRzlJbURWT0lIRGQ3TVZydnJZOXdSNlhIY3RKSHh6ZjlKdFcyMkFfb2F1M3g4R19HeDl2ZjdaMUs3YUkzdGNoTjFSSDYwXzNpSTFTN0Z5VVBCNGNGaWhiN3MwZEx4b3QwZlFmYWpEVDBfVG9sX0l2VzlkaTVQOUJhd20tQVpiX0FWN2dFVk5WZEtxcVdNbHZjRS1MQ3VyN1N4YS01YW5PbVZCOXhvVjFUNGI3OVFRIn0]]


The checklist is intentionally short. A repeatable first ten minutes is more valuable than a long list nobody can follow under pressure.
