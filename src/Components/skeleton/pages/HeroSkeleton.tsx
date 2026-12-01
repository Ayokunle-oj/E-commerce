import { memo } from "react";
// Reuses the ad board's own layout classes, so the box has the same size, padding and radius.
import "../../Adborad/AdBoard.css";
import { Skeleton, SkeletonText } from "../Skeleton";
import "./pageSkeletons.css";

/** The promotional banner (AdBoard): tag, headline, subtitle, button, picture, progress dots, controls. */
export const HeroSkeleton = memo(function HeroSkeleton() {
  return (
    <div className="ad-board-wrap">
      <div className="ad-board sk-hero">
        <div className="ad-board__viewport">
          <div className="ad-board__slide ad-board__slide--active">
            <div className="ad-board__content">
              <Skeleton width="4.5rem" height="1.125rem" radius="pill" />
              <div className="sk-hero__title">
                <Skeleton width="min(16rem, 100%)" />
                <Skeleton width="min(11rem, 70%)" />
              </div>
              <SkeletonText
                className="sk-hero__sub"
                lines={2}
                size="sm"
                width="min(20rem, 100%)"
                lastLineWidth="min(13rem, 70%)"
              />
              <Skeleton className="sk-hero__cta" width="7rem" radius="pill" />
            </div>
            <div className="ad-board__media">
              <Skeleton className="sk-hero__art" radius="circle" />
            </div>
          </div>
        </div>

        <div className="ad-board__dots">
          {[0, 1, 2].map((dot) => (
            <span key={dot} className="ad-board__dot">
              <Skeleton height={4} radius="pill" />
            </span>
          ))}
        </div>
        <div className="ad-board__controls">
          <span className="ad-board__arrow">
            <Skeleton width={36} height={36} radius="circle" />
          </span>
          <Skeleton width={36} height={36} radius="circle" />
          <span className="ad-board__arrow">
            <Skeleton width={36} height={36} radius="circle" />
          </span>
        </div>
      </div>
    </div>
  );
});
