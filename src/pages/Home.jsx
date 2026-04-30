import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import { Link } from "react-router-dom";

function Home() {
  const [posts, setPosts] = useState([]);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("created_at");
  const [loading, setLoading] = useState(true);
  const [filterFlag, setFilterFlag] = useState("");

  useEffect(() => {
    fetchPosts();
  }, [sortBy]);

  async function fetchPosts() {
    setLoading(true);
    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .order(sortBy, { ascending: false });

    if (error) {
      console.error(error);
    } else {
      setPosts(data);
    }
    setLoading(false);
  }

  const filteredPosts = posts
    .filter((post) => post.title.toLowerCase().includes(search.toLowerCase()))
    .filter((post) => filterFlag === "" || post.flag === filterFlag);

  return (
    <div>
      <input
        type="text"
        placeholder="Search posts..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
        <option value="created_at">Sort by Date</option>
        <option value="upvotes">Sort by Upvotes</option>
      </select>
      <select
        value={filterFlag}
        onChange={(e) => setFilterFlag(e.target.value)}
      >
        <option value="">All Posts</option>
        <option value="Question">Question</option>
        <option value="Opinion">Opinion</option>
        <option value="Discussion">Discussion</option>
        <option value="News">News</option>
      </select>

      {loading ? (
        <div>Loading...</div>
      ) : (
        filteredPosts.map((post) => (
          <Link
            to={`/post/${post.id}`}
            key={post.id}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <div>
              <h2>{post.title}</h2>
              <p>{new Date(post.created_at).toLocaleDateString()}</p>
              <p>Upvotes: {post.upvotes}</p>
            </div>
          </Link>
        ))
      )}
    </div>
  );
}

export default Home;
