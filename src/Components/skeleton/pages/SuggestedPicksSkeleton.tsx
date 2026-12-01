import { memo } from "react";
import "../../suggestion/SuggestedPicks.css";
import { Skeleton } from "../Skeleton";
import "./pageSkeletons.css";

const PICKS = Array.from({ length: 10 }, (_, index) => index);

/** The "Suggested picks" strip: heading, link, and a row of icon tiles. */
export const SuggestedPicksSkeleton = memo(function SuggestedPicksSkeleton() {
  return (
    <section className="suggested_picks sk-picks">
      <div className="suggested_picks_header">
        <Skeleton width="9rem" height="1.125rem" />
        <span className="sk-picks__link">
          <Skeleton width="7rem" height="0.875rem" />
        </span>
      </div>
      <ul className="suggested_picks_list">
        {PICKS.map((pick) => (
          <li key={pick} className="suggested_picks_item">
            <div className="suggested_pick">
              <span className="suggested_pick_media sk-rel">
                <Skeleton fill radius="none" />
              </span>
              <Skeleton width="3rem" height="0.75rem" />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
});
