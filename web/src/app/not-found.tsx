import Link from "next/link";

export default function NotFound() {
  return (
    <main className="shell page-intro">
      <h1>Page not found</h1>
      <p className="lede">This address is not part of the portfolio.</p>
      <Link className="btn btn-primary" href="/en">
        Back to the home page
      </Link>
    </main>
  );
}
