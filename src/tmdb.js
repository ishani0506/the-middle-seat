const headers = {
  Authorization: `Bearer ${import.meta.env.VITE_TMDB_TOKEN}`,
};

async function tmdb(path) {
  const res = await fetch(`https://api.themoviedb.org/3${path}`, { headers });
  if (!res.ok) throw new Error(`TMDB error ${res.status}`);
  return res.json();
}

export async function getMovies(page) {
  const data = await tmdb(
    `/discover/movie?sort_by=popularity.desc&include_adult=false&page=${page}`
  );
  return data.results;
}

export async function getProviders(movieId) {
  const data = await tmdb(`/movie/${movieId}/watch/providers`);
  return data.results?.IN?.flatrate ?? [];
}

export const posterUrl = (path) => `https://image.tmdb.org/t/p/w342${path}`;