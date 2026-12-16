const cache = {}

export async function loadQuery(name) {
  if (!cache[name]) {
    const res = await fetch(`queries/${name}.gql`)
    if (!res.ok) throw new Error(`Query file not found: ${name}.gql`)
    cache[name] = await res.text()
  }
  return cache[name]
}