import { LandingPage } from "@/components/landing/landing-page";
import { SignedInRedirect } from "@/components/landing/signed-in-redirect";
import type { Metadata } from "next";
import { cookies } from "next/headers";

const title = "Mail Template Hub: email templates sent from your own inbox";
const description =
  "Design an email once, fill in the names, and send it from your own Gmail or Outlook address. Replies come back to you.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website" },
};

export default async function Home() {
  // The readable CSRF cookie is set and cleared together with the session. Checking it here keeps
  // the landing page from flashing in front of people who are already signed in.
  const maySignedIn = (await cookies()).has("mth_csrf");
  return maySignedIn ? (
    <SignedInRedirect>
      <LandingPage />
    </SignedInRedirect>
  ) : (
    <LandingPage />
  );
}
