import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import {
  Skeleton,
  SkeletonAvatar,
  SkeletonButton,
  SkeletonImage,
  SkeletonText,
} from "../Skeleton";
import SkeletonRegion from "../SkeletonRegion";
import "./pageSkeletons.css";

/* The account area (Pages/profile/*). AccountLayout draws a sidebar + content frame around every
   account page, so there is one shared FRAME skeleton, and one skeleton per page inside it:
   Overview, Profile, Addresses, and the "coming soon" pages. */

const NAV_GROUPS = [
  { label: false, rows: 1 },
  { label: true, rows: 5 },
  { label: true, rows: 3 },
  { label: true, rows: 1 },
];

/** AccountLayout: identity card + navigation on tablet and up, then the content column. */
function AccountFrame({ children }: { children: ReactNode }) {
  return (
    <div className="sk-account">
      <div className="sk-account__sidebar">
        <div className="sk-box sk-account__identity">
          <SkeletonAvatar size="lg" />
          <div className="sk-account__identity-text">
            <SkeletonText size="base" width="8rem" />
            <SkeletonText size="xs" width="10rem" />
          </div>
        </div>
        <div className="sk-box sk-account__nav">
          {NAV_GROUPS.map((group, index) => (
            <div key={index} className="sk-account__nav-group">
              {group.label && <Skeleton width="4.5rem" height="0.6875rem" />}
              {Array.from({ length: group.rows }, (_, row) => (
                <div key={row} className="sk-account__nav-row">
                  <Skeleton width="1.25rem" height="1.25rem" radius="md" />
                  <Skeleton width={row % 2 ? "5rem" : "6.5rem"} height="0.875rem" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="sk-account__content">
        {/* The "Sample data" note. Delete this line when AccountLayout drops the note. */}
        <Skeleton className="sk-account__sample" radius="md" />
        {children}
      </div>
    </div>
  );
}

/** PageHeader: optional back button (phones), title, optional description, optional buttons. */
function AccountPageHeader({
  back = true,
  description = false,
  action = false,
}: {
  back?: boolean;
  description?: boolean;
  action?: boolean;
}) {
  return (
    <div className="sk-account__header">
      {back && (
        <span className="sk-account__back">
          <Skeleton width="2.75rem" height="2.75rem" radius="circle" />
        </span>
      )}
      <div className="sk-account__header-text">
        <SkeletonText size="xl" width="10rem" />
        {description && <SkeletonText size="sm" width="16rem" />}
      </div>
      {action && <Skeleton width="8rem" height="2.5rem" radius="md" />}
    </div>
  );
}

const MENU_GROUPS = [5, 3, 1];
const SAVED = [0, 1, 2, 3];

/** My account (/account): profile card, orders + address cards, wishlist card, phone menu. */
export function AccountOverviewSkeleton() {
  return (
    <SkeletonRegion label="your account">
      <AccountFrame>
        <AccountPageHeader back={false} />

        <section className="sk-box sk-overview-profile">
          <SkeletonAvatar size="xl" />
          <div className="sk-overview-profile__info">
            <SkeletonText size="lg" width="10rem" />
            <div className="sk-overview-profile__details">
              <Skeleton width="13rem" height="0.875rem" />
              <Skeleton width="9rem" height="0.875rem" />
              <Skeleton width="11rem" height="0.875rem" />
            </div>
            <Skeleton width="7rem" height="1.5rem" radius="pill" />
          </div>
          <div className="sk-overview-profile__edit">
            <SkeletonButton size="md" width="8.5rem" />
          </div>
        </section>

        <div className="sk-overview-cards">
          <section className="sk-box">
            <div className="sk-overview-card__head">
              <SkeletonText size="lg" width="8rem" />
            </div>
            <div className="sk-overview-empty">
              <Skeleton width="3rem" height="3rem" radius="circle" />
              <SkeletonText size="base" width="7rem" />
              <SkeletonText size="sm" width="14rem" />
              <SkeletonButton size="sm" width="8rem" />
            </div>
          </section>

          <section className="sk-box">
            <div className="sk-overview-card__head">
              <SkeletonText size="lg" width="9rem" />
              <Skeleton width="4.5rem" height="0.875rem" />
            </div>
            <div className="sk-overview-address">
              <div className="sk-overview-address__tags">
                <Skeleton width="4rem" height="1.375rem" radius="pill" />
                <Skeleton width="4.5rem" height="1.375rem" radius="pill" />
              </div>
              <SkeletonText size="base" width="9rem" />
              <SkeletonText size="sm" width="14rem" />
              <SkeletonText size="sm" width="11rem" />
              <SkeletonText size="sm" width="8rem" />
            </div>
          </section>
        </div>

        <section className="sk-box">
          <div className="sk-overview-card__head">
            <SkeletonText size="lg" width="6rem" />
            <Skeleton width="6rem" height="0.875rem" />
          </div>
          <ul className="sk-overview-saved">
            {SAVED.map((item) => (
              <li key={item} className="sk-overview-saved__item">
                <SkeletonImage ratio={1} radius="md" />
                <SkeletonText size="sm" lines={2} lastLineWidth="60%" />
                <Skeleton width="4rem" height="0.875rem" />
              </li>
            ))}
          </ul>
        </section>

        {/* Phones only: the full list of account sections */}
        <section className="sk-overview-menu">
          <SkeletonText size="lg" width="11rem" />
          {MENU_GROUPS.map((rows, group) => (
            <div key={group} className="sk-overview-menu__group">
              <Skeleton width="4.5rem" height="0.6875rem" />
              <div className="sk-overview-menu__list">
                {Array.from({ length: rows }, (_, row) => (
                  <div key={row} className="sk-overview-menu__row">
                    <Skeleton width="1.25rem" height="1.25rem" radius="md" />
                    <div className="sk-overview-menu__text">
                      <SkeletonText size="sm" width="6rem" />
                      <SkeletonText size="xs" width="11rem" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
      </AccountFrame>
    </SkeletonRegion>
  );
}

const FORM_FIELDS = [0, 1, 2];

/** Profile (/account/profile): photo, personal details form, security row, account facts. */
export function AccountProfileSkeleton() {
  return (
    <SkeletonRegion label="your profile">
      <AccountFrame>
        <AccountPageHeader description />
        <div className="sk-profile">
          <section className="sk-box">
            <SkeletonText size="lg" width="6rem" />
            <div className="sk-profile__photo">
              <SkeletonAvatar size="xl" />
              <div className="sk-profile__photo-body">
                <div className="sk-profile__photo-actions">
                  <SkeletonButton size="sm" width="7rem" />
                  <SkeletonButton size="sm" width="5rem" />
                </div>
                <SkeletonText size="sm" width="min(15rem, 100%)" />
              </div>
            </div>
          </section>

          <section className="sk-box">
            <SkeletonText size="lg" width="9rem" />
            <div className="sk-profile__form">
              {FORM_FIELDS.map((field) => (
                <div key={field} className="sk-profile__field">
                  <Skeleton width="5.5rem" height="0.875rem" />
                  <Skeleton height={44} radius="md" />
                </div>
              ))}
              <div className="sk-profile__actions">
                <SkeletonButton size="md" width="9rem" />
              </div>
            </div>
          </section>

          <section className="sk-box">
            <SkeletonText size="lg" width="6rem" />
            <div className="sk-profile__row">
              <Skeleton width="2.5rem" height="2.5rem" radius="circle" />
              <div className="sk-profile__row-text">
                <SkeletonText size="base" width="6rem" />
                <SkeletonText size="sm" width="12rem" />
              </div>
              <SkeletonButton size="sm" width="6.5rem" />
            </div>
          </section>

          <section className="sk-box">
            <SkeletonText size="lg" width="6rem" />
            <div className="sk-profile__facts">
              <div>
                <SkeletonText size="sm" width="3.5rem" />
                <Skeleton width="4.5rem" height="1.5rem" radius="pill" />
              </div>
              <div>
                <SkeletonText size="sm" width="6rem" />
                <SkeletonText size="base" width="7rem" />
              </div>
            </div>
          </section>
        </div>
      </AccountFrame>
    </SkeletonRegion>
  );
}

const ADDRESS_CARDS = [0, 1];

/** Addresses (/account/addresses): "Add address" button, count, and a grid of address cards. */
export function AccountAddressesSkeleton() {
  return (
    <SkeletonRegion label="your addresses">
      <AccountFrame>
        <AccountPageHeader description action />
        <ul className="sk-addresses">
          {ADDRESS_CARDS.map((card) => (
            <li key={card} className="sk-box sk-address-card">
              <div className="sk-address-card__body">
                <div className="sk-address-card__tags">
                  <Skeleton width="4rem" height="1.375rem" radius="pill" />
                  {card === 0 && (
                    <Skeleton width="4.5rem" height="1.375rem" radius="pill" />
                  )}
                </div>
                <SkeletonText size="base" width="9rem" />
                <SkeletonText size="sm" width="85%" />
                <SkeletonText size="sm" width="60%" />
                <Skeleton width="8rem" height="0.875rem" />
              </div>
              <div className="sk-address-card__actions">
                <Skeleton height={40} radius="md" />
                <Skeleton height={40} radius="md" />
                <Skeleton className="sk-address-card__wide" height={40} radius="md" />
              </div>
            </li>
          ))}
        </ul>
      </AccountFrame>
    </SkeletonRegion>
  );
}

/** Orders, Delivery, Coupons, Reviews, Settings, Help: a header and one "coming soon" card. */
export function AccountPlaceholderSkeleton() {
  return (
    <SkeletonRegion label="your account">
      <AccountFrame>
        <AccountPageHeader />
        <div className="sk-box sk-account__empty">
          <Skeleton width="4rem" height="4rem" radius="circle" />
          <SkeletonText size="lg" width="12rem" />
          <SkeletonText size="sm" width="16rem" />
          <SkeletonButton size="md" width="10rem" />
        </div>
      </AccountFrame>
    </SkeletonRegion>
  );
}

/** For the lazy /account/* route: shows the skeleton of the account page being opened. */
export function AccountRouteSkeleton() {
  const { pathname } = useLocation();
  const section = pathname.replace(/^\/account\/?/, "").split("/")[0];

  switch (section) {
    case "":
      return <AccountOverviewSkeleton />;
    case "profile":
      return <AccountProfileSkeleton />;
    case "addresses":
      return <AccountAddressesSkeleton />;
    default:
      return <AccountPlaceholderSkeleton />;
  }
}
