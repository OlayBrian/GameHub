import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import { Link } from "react-router-dom";
import "./Home.css";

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
    <div className="home-container">
      <div className="search-sort-bar">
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
      </div>

      {loading ? (
        <div className="home-status-card">
          <p className="home-status-title">Loading posts...</p>
          <p className="home-status-text">
            Pulling in the latest conversations for you.
          </p>
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="home-status-card">
          <p className="home-status-title">No posts found</p>
          <p className="home-status-text">
            Try a different search or clear the filter to see more posts.
          </p>
        </div>
      ) : (
        filteredPosts.map((post) => (
          <Link className="posts-back" to={`/post/${post.id}`} key={post.id}>
            <div className="post-card">
              {post.flag && <span className="post-flag">{post.flag}</span>}
              <h2>{post.title}</h2>
              <div className="post-meta">
                <p>{new Date(post.created_at).toLocaleDateString()}</p>
                <p className="post-upvotes">Upvotes: {post.upvotes}</p>
              </div>
            </div>
          </Link>
        ))
      )}
    </div>
  );
}

export default Home;
