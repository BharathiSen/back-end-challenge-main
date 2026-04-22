export default function HomePage() {
  return (
    <main className="container">
      <h1>Slooze Backend Challenge</h1>
      <p>This project is implemented with Next.js, Prisma, and GraphQL.</p>
      <p>Use the GraphQL endpoint at <strong>/api/graphql</strong>.</p>
      <h2>Auth Simulation</h2>
      <p>Send header <code>x-user-id</code> with one of:</p>
      <ul>
        <li>u-nick (Admin)</li>
        <li>u-marvel (Manager, India)</li>
        <li>u-america (Manager, America)</li>
        <li>u-thanos / u-thor (Member, India)</li>
        <li>u-travis (Member, America)</li>
      </ul>
    </main>
  );
}
