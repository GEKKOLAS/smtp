import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Landing } from "./landing";
import { SignedInRedirect } from "./signed-in-redirect";

const title = "Mail Template Hub: your inbox, by design";
const description =
  "Build beautiful emails with AI and send them from Gmail or Outlook.";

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
      <Landing />
    </SignedInRedirect>
  ) : (
    <Landing />
  );
}
