import Link from "next/link";
import { Header } from "@/components/header";
export default function NotFound() {
  return (
    <>
      <Header plain />
      <div className="page-band" />
      <main id="content" className="page">
        <h1>We can’t find that page.</h1>
        <p>The link may be old or incomplete.</p>
        <Link className="button" href="/">Go to the home page</Link>
      </main>
    </>
  );
}
