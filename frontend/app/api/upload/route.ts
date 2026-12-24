const respond = () => Response.json({ name: 'Fake Upload Process' }, { headers: { 'Access-Control-Allow-Origin': '*' } });

export { respond as GET, respond as POST };
