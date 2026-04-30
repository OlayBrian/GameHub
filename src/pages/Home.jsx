import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import { Link } from "react-router-dom";

function Home() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    fetchPosts();
  }, []);

  async function fetchPosts() {
    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
    } else {
      setPosts(data);
    }
  }

  return (
    <>
      <div>
        {posts.map((post) => (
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
        ))}
      </div>
    </>
  );
}

export default Home;
