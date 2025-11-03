import { useState, useEffect, useRef, useCallback } from 'react';
import { 
  INITIAL_VISIBLE_TASKS, 
  TASKS_TO_LOAD, 
  LOAD_MORE_DELAY,
  INTERSECTION_ROOT_MARGIN,
  INTERSECTION_THRESHOLD 
} from '@/constants/board';

interface UseInfiniteScrollOptions {
  totalItems: number;
  initialVisible?: number;
  itemsToLoad?: number;
  loadDelay?: number;
}

export function useInfiniteScroll({
  totalItems,
  initialVisible = INITIAL_VISIBLE_TASKS,
  itemsToLoad = TASKS_TO_LOAD,
  loadDelay = LOAD_MORE_DELAY,
}: UseInfiniteScrollOptions) {
  const [visibleCount, setVisibleCount] = useState(initialVisible);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const observerTarget = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const prevTotalItemsRef = useRef(totalItems);

  // Reset visible count when totalItems decreases significantly
  const effectiveVisibleCount = visibleCount > totalItems ? initialVisible : visibleCount;
  const hasMore = effectiveVisibleCount < totalItems;

  const loadMore = useCallback(() => {
    if (isLoadingMore || !hasMore) return;
    
    setIsLoadingMore(true);
    setTimeout(() => {
      setVisibleCount(prev => Math.min(prev + itemsToLoad, totalItems));
      setIsLoadingMore(false);
    }, loadDelay);
  }, [isLoadingMore, hasMore, totalItems, itemsToLoad, loadDelay]);

  // Set up intersection observer
  useEffect(() => {
    const target = observerTarget.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore) {
          loadMore();
        }
      },
      {
        root: scrollContainerRef.current,
        rootMargin: INTERSECTION_ROOT_MARGIN,
        threshold: INTERSECTION_THRESHOLD,
      }
    );

    observer.observe(target);

    return () => {
      if (target) {
        observer.unobserve(target);
      }
    };
  }, [hasMore, isLoadingMore, loadMore]);

  // Track when totalItems changes to reset if needed
  useEffect(() => {
    if (prevTotalItemsRef.current !== totalItems) {
      prevTotalItemsRef.current = totalItems;
      // Only reset if visible count exceeds new total
      if (visibleCount > totalItems && totalItems > 0) {
        // Defer state update to avoid synchronous setState
        requestAnimationFrame(() => {
          setVisibleCount(Math.min(initialVisible, totalItems));
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalItems, initialVisible]);

  return {
    visibleCount: effectiveVisibleCount,
    hasMore,
    isLoadingMore,
    observerTarget,
    scrollContainerRef,
  };
}
