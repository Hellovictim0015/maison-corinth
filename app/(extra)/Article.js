export default function Article({ page }) {
  return (
    <article>
      <h1>{page.title}</h1>
      {page.image && <img className="cover" src={'/uploads/' + page.image} alt={page.title} />}
      {page.body.split(/\n\s*\n/).map((block, i) => {
        const h = /^#{2,3}\s+(.*)/.exec(block.trim());
        if (!h) return <p key={i} style={{ whiteSpace: 'pre-line' }}>{block.trim()}</p>;
        const [, first] = h;
        const rest = block.trim().split('\n').slice(1).join('\n');
        return <div key={i}><h2>{first}</h2>{rest && <p style={{ whiteSpace: 'pre-line' }}>{rest}</p>}</div>;
      })}
      <p><a className="xbtn" href="/#shop">See the designs</a></p>
    </article>
  );
}
