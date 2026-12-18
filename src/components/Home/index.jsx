import React from "react";
import { useSelector } from "react-redux";

import "./style.scss";
import Card from "../Card";
import { sortedByPublishedAtDesc } from "../../utils";

const Home = () => {
  const posts = useSelector((state) => state.posts);
  const loading = useSelector((state) => state.loading);

  const publishedPosts = sortedByPublishedAtDesc(
    posts.filter(post => post.isPublished === true)
  );

  return (
    <div className="home-posts">
      <ul className="home-posts-list">
        {/* Placeholders : mêmes éléments de liste que les cartes, donc mêmes
            marges, bordure et ombre */}
        {loading && [0, 1].map((index) => (
          <li key={index} className="card home-loading-box" aria-hidden="true">
            <span className="home-loading-box-title"></span>
            <span className="home-loading-box-subtitle"></span>
            <span className="home-loading-box-button"></span>
          </li>
        ))}
        {!loading &&
          publishedPosts.map((post, index) => (
            <Card
              key={post._id || post.id}
              post={post}
              isLCP={index < 2}
            />
          ))}
      </ul>
    </div>
  );
};

export default Home;
