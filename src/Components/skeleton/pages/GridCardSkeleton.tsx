import { Skeleton } from "../Skeleton";
import "./gridCardSkeleton.css";

function GridCardSkeleton() {
  return (
    <div className="grid-card-sk">
      <div className="grid-card-sk__media">
        <Skeleton fill radius="none" />
      </div>
      <Skeleton width="70%" height="0.75rem" />
      <Skeleton width="45%" height="1rem" />
    </div>
  );
}
export default GridCardSkeleton;
