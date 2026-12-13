<<<<<<< HEAD
# Shared-Ride
=======
# SharedRide — Smart Campus Ride Sharing Platform
**Live Demo :** [https://Shared-Ride.vercel.app](https://shared-ridev2.vercel.app/)<br>
SharedRide helps university students and staff travelling to railway stations and airports discover and coordinate shared rides based on pickup location, destination, and a **±30-minute departure window**.

## Technology Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React
- **AWS Backend Integration**:
  - **AWS API Gateway** (`VITE_API_URL`)
  - **AWS Lambda** & **Amazon DynamoDB** (`GET /rides`, `POST /rides`)
  - **Amazon Cognito** (`VITE_COGNITO_*` User Pool authentication)

## Features

- **Homepage**: Hero transit overview, quick ride search bar, benefits, 5 popular corridors (`KIIT Campus`, `Bhubaneswar Railway Station`, `Patia Railway Station`, `Cuttack Railway Station`, `Biju Patnaik International Airport`), and 4-step workflow.
- **Find Ride**: Filter by pickup location, destination, and departure date/time with ±30-minute smart window matching and per-person fare estimates.
- **Create Ride**: Publish shared rides with validated inputs, live per-person fare calculation, and ISO 8601 `departureTime` with timezone offset sent to `POST /rides`.
- **Amazon Cognito Campus Auth**: Campus email validation (`@kiit.ac.in`, `.edu`, `.edu.in`, `.ac.in`), sign-in, registration, verification code confirmation, and `Authorization: Bearer <idToken>` forwarding to API Gateway.
- **Personal Dashboard & Safety**: Live `Created Rides` listing via `GET /rides`; `Join Ride`, `Joined Rides`, `Ride History`, and `Safety Reporting` are transparently marked unavailable until their backend endpoints (`POST /rides/{id}/join`, `GET /rides/joined`, `GET /rides/history`, `POST /reports`) are deployed.
- **Light & Dark Mode**: Persistent theme toggle with full contrast compliance.

## Project Structure

```text
src/
├── constants/
│   └── destinations.ts       # Popular campus, railway, and airport hubs
├── types/
│   └── ride.ts               # TypeScript models for rides, filters, and Cognito sessions
├── utils/
│   ├── rideLogic.ts          # ISO-8601 timezone formatting, 30-min matching, fare split & validation
│   └── rideLogic.test.ts     # Node test runner unit tests
├── services/
│   ├── api.ts                # Fetch API client for GET /rides & POST /rides
│   └── cognito.ts            # Amazon Cognito User Pool client (public client IDs only)
├── components/
│   ├── AuthModal.tsx         # Campus email login, registration & confirmation modal
│   ├── Footer.tsx            # Site footer
│   ├── JoinRideModal.tsx     # Join ride confirmation view (marked unavailable pending endpoint)
│   ├── Navbar.tsx            # Responsive navigation bar & theme switch
│   ├── RideCard.tsx          # Ride listing card with seats, time, destination & per-person fare
│   ├── ToastContainer.tsx    # Toast notifications
│   └── UnavailableNotice.tsx # Pending backend endpoint notice banner
└── pages/
    ├── HomePage.tsx
    ├── FindRidePage.tsx
    ├── CreateRidePage.tsx
    ├── DashboardPage.tsx
    └── SafetyPage.tsx
```

## Environment Variables

Copy `.env.example` to `.env` and populate your AWS configuration:

```env
# AWS API Gateway base URL (no trailing slash)
VITE_API_URL="https://your-api-id.execute-api.ap-south-1.amazonaws.com/prod"

# Amazon Cognito public client settings (never place AWS secret keys here)
VITE_COGNITO_REGION="ap-south-1"
VITE_COGNITO_USER_POOL_ID="ap-south-1_XXXXXXXXX"
VITE_COGNITO_CLIENT_ID="your-app-client-id"
VITE_COGNITO_DOMAIN="your-domain.auth.ap-south-1.amazoncognito.com"

# Comma-separated allowed campus email domains
VITE_CAMPUS_EMAIL_DOMAINS="kiit.ac.in,edu,edu.in,ac.in"
```

### AWS Backend Notes

1. **API Gateway CORS**: Enable `Access-Control-Allow-Origin` and allow `GET, POST, OPTIONS` with `Content-Type` and `Authorization` headers on `/rides`.
2. **Existing Endpoints**:
   - `GET /rides?pickup=...&destination=...&departureTime=...`
   - `POST /rides` expecting `{ pickup, destination, departureTime, availableSeats, estimatedFare }` where `departureTime` is ISO 8601 with timezone offset (e.g. `2026-12-15T09:30:00+05:30`).
3. **Amazon Cognito App Client**: Enable `ALLOW_USER_PASSWORD_AUTH` (for direct sign-in) and/or configure your Cognito Hosted UI callback URL to match your deployed origin.

## Setup, Testing & Build

```bash
# 1. Install dependencies
npm install

# 2. Run unit tests
npx tsx --test src/utils/rideLogic.test.ts

# 3. Start local development server
npm run dev

# 4. Typecheck and build production bundle
npm run lint
npm run build
```

## Deployment

Deploy the static `dist/` bundle produced by `npm run build` to **AWS Amplify Hosting**, **Amazon S3 + CloudFront**, or any static host, configuring the `VITE_*` environment variables in your build pipeline.
>>>>>>> 867ec41 (Deploy SharedRide V2 with AWS integration)
