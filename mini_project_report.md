# Mini Project Report

## Explore360 — Easy Tourism System

**Submitted By:** Kapadi Mayur Dnyaneshwar (94)

**Institute:** D.Y. Patil Institute of MCA and Management, Akurdi, Pune — 411044

**Academic Year:** 2024–2025

---

## Title Page

Project Title: Explore360 — Easy Tourism System

Course: Master of Computer Applications (MCA)

Submitted to: D.Y. Patil Institute of MCA and Management, Akurdi

Submitted by: Kapadi Mayur Dnyaneshwar (94)

---

## Abstract

Explore360 is a smart tourism guide that helps travelers discover nearby attractions, facilities, and experiences around a chosen location. The system converts user-entered locations into coordinates, fetches points of interest (POIs), and presents results as both a list and on an interactive map. Explore360 focuses on simplifying travel planning by providing personalized suggestions, route visualization, and an intuitive UI. For the frontend prototype we used React, Tailwind CSS and OpenStreetMap (Leaflet) with OpenTripMap/Nominatim as data sources for POIs and geocoding.

---

## Declaration

I hereby declare that the project entitled “Explore360 — Easy Tourism System” submitted to D.Y. Patil Institute of MCA and Management (Akurdi) is my original work and has not been submitted earlier for any other degree or diploma.

Submitted by: Kapadi Mayur Dnyaneshwar (94)

---

## Acknowledgement

I express my gratitude to the faculty and mentors for their guidance, and to peers who helped in testing and feedback. Their suggestions were valuable in completing this project.

---

## Table of Contents

1. Introduction
2. Objective
3. Problem Definition
4. Proposed System
5. System Architecture & Modules
6. Technology Stack
7. Implementation (Frontend focus)
8. Testing & Validation
9. Expected Outcome
10. Future Scope
11. Conclusion
12. References
13. Appendix — How to run

---

## 1. Introduction

Travelers often struggle when exploring unfamiliar locations. Finding attractions, restaurants, hotels or services requires multiple manual searches and time. Explore360 is a web-based solution aimed at streamlining discovery by combining map visualization, POI data, and an easy search/filter UI.

## 2. Objective

- Provide a user-friendly platform to discover attractions around any entered location.
- Visualize places on a map and provide list-based details (images, short descriptions, distance, and category).
- Implement authentication (frontend-simulated), search, and filtering features.
- Offer a clean, responsive UI that works on desktop and mobile.

## 3. Problem Definition

Manual exploration is slow and lacks personalization. Users need a single app that quickly lists nearby attractions, shows them on a map, and offers basic filters and details so they can plan their trip faster.

## 4. Proposed System

Explore360 provides:

- Secure accounts (simulated JWT on frontend for this prototype).
- Search box to enter any location name (e.g., Paris, Tokyo, Nashik).
- Geocoding (Nominatim) to convert location names to coordinates.
- POI lookup (OpenTripMap) to retrieve nearby tourist places within a configurable radius.
- Interactive map using OpenStreetMap (Leaflet) with markers and popups.
- Card-based list view with images and descriptions for each place.
- Basic filtering and rating display. 

> Note: The initial project plan mentioned Google Maps — the prototype uses OpenStreetMap and OpenTripMap as free/open alternatives. You can easily switch to Google Maps/Places later if required.

## 5. System Architecture & Modules

- Client (React + Vite): UI components, routing, auth context, map and search.
- External APIs: Nominatim (geocoding), OpenTripMap (POIs), Unsplash or OpenTripMap previews for images.
- (Future) Server (Node + Express) and Database (MongoDB) for persistence, real JWT and saved favorites.

Major modules:
- `AuthContext` — manages simulated authentication.
- `Home` — search bar, results list, and map.
- `MapComponent` — Leaflet-based map rendering markers and popups.
- `PlaceCard` — displays place details and images.
- `utils/locationUtils.js` — geocoding + POI fetching helper functions.

## 6. Technology Stack

- Frontend: React, Vite, Tailwind CSS, Framer Motion, react-leaflet (Leaflet)
- APIs: OpenStreetMap (Nominatim), OpenTripMap (POIs), Unsplash (optional images)
- Authentication: JWT (frontend simulation)
- Tools: VS Code, Git, Postman

## 7. Implementation (Frontend focus)

Key features implemented in the prototype:

- Responsive layout using Tailwind CSS.
- Search flow:
  1. User enters a location and submits.
  2. App calls Nominatim to get coordinates for the location.
  3. App requests nearby POIs from OpenTripMap (within 5 km radius).
  4. Details for top POIs (name, description, coordinates, preview image) are retrieved and rendered as cards and markers.
- Map integration with `react-leaflet` showing OSM tiles and markers; popups show brief info.
- Place cards show images (with fallback), truncated descriptions, address when available, and distance.
- Loading and error states for network operations.

Files of interest:
- `src/pages/Home.jsx`
- `src/components/MapComponent.jsx`
- `src/components/PlaceCard.jsx`
- `src/context/AuthContext.jsx`
- `src/utils/locationUtils.js`

## 8. Testing & Validation

- Manual testing performed for multiple locations (e.g., Paris, London, New York, Nashik) to confirm geocoding and POI fetching.
- Validated markers appear at expected coordinates and popups/cards show correct information.
- Handled edge cases: location not found, no POIs found, and image load failures.

## 9. Expected Outcome

A working frontend application that:
- Accepts any location string and centers the map to the location.
- Displays a list and map markers of real tourist attractions nearby.
- Provides details (images, descriptions, distance) for each place.

## 10. Future Scope

- Add backend (Node + Express + MongoDB) for user persistence and favorites.
- Integrate Directions/Route optimization (OSRM or Google Directions API).
- Add weather API for local forecasts when planning.
- Add AI-driven personalization (recommendations based on history and preferences).
- Create mobile app (React Native) and multi-language support.

## 11. Conclusion

Explore360 demonstrates a practical approach to travel discovery: converting location names, fetching POIs, and visualizing them on an interactive map provides a fast, intuitive way for users to find nearby attractions. The prototype serves as a solid base for further features such as booking, persistence, and advanced personalization.

## 12. References

- OpenStreetMap — https://www.openstreetmap.org
- Nominatim (OpenStreetMap geocoding) — https://nominatim.openstreetmap.org
- OpenTripMap — https://opentripmap.io
- Unsplash — https://unsplash.com
- React — https://reactjs.org
- Vite — https://vitejs.dev
- Leaflet — https://leafletjs.com
- Tailwind CSS — https://tailwindcss.com

## 13. Appendix — How to run (local)

1. Install dependencies:

```bash
npm install
```

2. Start the dev server:

```bash
npm run dev
```

3. Open `http://localhost:5173` in your browser.

Notes:
- If you use OpenTripMap in `src/utils/locationUtils.js`, set your API key in the file or (better) create a `.env` and load it via Vite environment variables.
 - If you use OpenTripMap in `src/utils/locationUtils.js`, set your API key in a `.env` file and load it via Vite environment variables (see `frontend/.env.example`).
- The prototype uses free/open services (Nominatim and OpenTripMap). For production usage, get your own API keys and respect terms of use.

---

*If you want, I can also:*
- Convert this Markdown to `frontend/mini_project_report.pdf` or `docx` (I can generate the Markdown file here; to get a PDF you'll export from your machine or I can suggest steps). 
- Add screenshots into the Appendix (if you provide images or want me to reference specific files).
- Tailor the content further to match your supervisor's formatting guidelines (margins, font size, cover page layout).

