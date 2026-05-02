import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Link } from "react-router-dom";
import "./Posts.css";

function Posts() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [referencedPost, setReferencedPost] = useState(null);
  const location = useLocation();
  const fromRepost = location.state?.fromRepost;

  useEffect(() => {
    fetchPost();
    fetchComments();
    getUser();
  }, [id]);

  async function getUser() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setUser(user);
  }

  async function fetchPost() {
    setLoading(true);
    setReferencedPost(null);

    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .eq("id", id)
      .single();

    if (error) console.error(error);
    else {
      setPost(data);
      if (data.repost_id) fetchReferencedPost(data.repost_id);
    }
    setLoading(false);
  }

  async function fetchComments() {
    const { data, error } = await supabase
      .from("comments")
      .select("*, profiles(profile_name)")
      .eq("post_id", id)
      .order("created_at", { ascending: true });

    if (error) console.error(error);
    else setComments(data);
  }

  async function handleUpvote() {
    const { error } = await supabase
      .from("posts")
      .update({ upvotes: post.upvotes + 1 })
      .eq("id", id);

    if (error) console.error(error);
    else setPost({ ...post, upvotes: post.upvotes + 1 });
  }

  async function handleDelete() {
    const { error } = await supabase.from("posts").delete().eq("id", id);

    if (error) console.error(error);
    else navigate("/");
  }

  async function handleComment(e) {
    e.preventDefault();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { error } = await supabase.from("comments").insert([
      {
        post_id: id,
        user_id: user.id,
        body: newComment,
      },
    ]);

    if (error) console.error(error);
    else {
      setNewComment("");
      fetchComments();
    }
  }

  async function handleDeleteComment(commentId) {
    const { error } = await supabase
      .from("comments")
      .delete()
      .eq("id", commentId);

    if (error) console.error(error);
    else fetchComments();
  }

  async function fetchReferencedPost(repostId) {
    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .eq("id", repostId)
      .single();

    if (error) console.error(error);
    else setReferencedPost(data);
  }
  if (loading) return <div className="posts-loading">Loading...</div>;

  return (
    <div className="posts-page">
      {fromRepost && (
        <button className="post-back-button" onClick={() => navigate(-1)}>
          Back to repost
        </button>
      )}
      <div className="post-detail-card">
        <div className="post-header">
          <h1>{post.title}</h1>
          <p className="post-body">{post.body}</p>
        </div>

        {referencedPost && (
          <div className="post-reference-card">
            <p className="post-reference-label">Referenced Post</p>
            <Link
              className="post-reference-link"
              to={`/post/${referencedPost.id}`}
              state={{ fromRepost: true }}
            >
              <h3>{referencedPost.title}</h3>
            </Link>
            <p>{referencedPost.body}</p>
          </div>
        )}

        {post.image_url && (
          <img className="post-media" src={post.image_url} alt="post" />
        )}

        {post.video_url && (
          <iframe
            className="post-media post-video"
            src={post.video_url.replace("watch?v=", "embed/")}
            allowFullScreen
            title={post.title}
          />
        )}

        <div className="post-meta-row">
          <p className="post-id-badge">Repost ID: {post.id}</p>
          <p>Upvotes: {post.upvotes}</p>
        </div>

        <div className="post-actions">
          <button onClick={handleUpvote}>Upvote</button>

          {user && user.id === post.user_id && (
            <>
              <button onClick={() => navigate(`/edit/${id}`)}>Edit</button>
              <button onClick={handleDelete}>Delete</button>
            </>
          )}
        </div>
      </div>

      <div className="comments-section">
        <h2>Comments</h2>

        <div className="comments-list">
          {comments.length === 0 ? (
            <div className="comments-empty">No comments yet.</div>
          ) : (
            comments.map((comment) => (
              <div className="comment-card" key={comment.id}>
                <p>
                  <strong>{comment.profiles?.profile_name}</strong>:{" "}
                  {comment.body}
                </p>
                {user && user.id === comment.user_id && (
                  <button
                    className="comment-delete-button"
                    onClick={() => handleDeleteComment(comment.id)}
                  >
                    Delete
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {user && (
        <div className="comment-form-card">
          <textarea
            placeholder="Add a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
          />
          <button onClick={handleComment}>Post Comment</button>
        </div>
      )}
    </div>
  );
}

export default Posts;
