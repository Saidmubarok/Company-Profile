import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { nodeById, tourManifest } from '../data/tour/manifest';
import type { TourNodeData } from '../data/tour/schema';

export function useTourNavigation() {
  const { nodeId: routeNodeId } = useParams<{ nodeId?: string }>();
  const navigate = useNavigate();

  const resolvedNodeId = useMemo(() => {
    if (routeNodeId && nodeById.has(routeNodeId)) return routeNodeId;
    return tourManifest.startNodeId;
  }, [routeNodeId]);

  const [historyStack, setHistoryStack] = useState<string[]>([]);
  const currentIdRef = useRef<string>(resolvedNodeId);
  const isGoingBackRef = useRef(false);

  // Normalize invalid or empty deep-link URLs to the active valid node.
  useEffect(() => {
    if (!routeNodeId || !nodeById.has(routeNodeId)) {
      navigate(`/virtual-tour/${tourManifest.startNodeId}`, { replace: true });
    }
  }, [routeNodeId, navigate]);

  const currentNode: TourNodeData = nodeById.get(resolvedNodeId) ?? tourManifest.nodes[0];
  const previousNodeId = useMemo(() => {
    for (let i = historyStack.length - 1; i >= 0; i--) {
      if (historyStack[i] !== resolvedNodeId && nodeById.has(historyStack[i])) {
        return historyStack[i];
      }
    }
    return null;
  }, [historyStack, resolvedNodeId]);
  const previousNode = previousNodeId ? nodeById.get(previousNodeId) ?? null : null;

  const recordNodeChange = useCallback(
    (nextNodeId: string, fromNodeId?: string) => {
      if (!nodeById.has(nextNodeId)) return;
      if (isGoingBackRef.current) {
        isGoingBackRef.current = false;
        currentIdRef.current = nextNodeId;
        if (nextNodeId !== routeNodeId) {
          navigate(`/virtual-tour/${nextNodeId}`, { replace: false });
        }
        return;
      }

      const prev = fromNodeId && nodeById.has(fromNodeId) ? fromNodeId : currentIdRef.current;
      if (prev && prev !== nextNodeId) {
        setHistoryStack((stack) => {
          if (stack[stack.length - 1] === prev) return stack;
          const next = [...stack, prev];
          return next.length > 30 ? next.slice(next.length - 30) : next;
        });
      }
      currentIdRef.current = nextNodeId;
      if (nextNodeId !== routeNodeId) {
        navigate(`/virtual-tour/${nextNodeId}`, { replace: false });
      }
    },
    [navigate, routeNodeId]
  );

  const navigateToNode = useCallback(
    (targetNodeId: string) => {
      if (!nodeById.has(targetNodeId)) return;
      if (targetNodeId === currentIdRef.current) return;
      const prev = currentIdRef.current;
      setHistoryStack((stack) => {
        if (stack[stack.length - 1] === prev) return stack;
        const next = [...stack, prev];
        return next.length > 30 ? next.slice(next.length - 30) : next;
      });
      currentIdRef.current = targetNodeId;
      navigate(`/virtual-tour/${targetNodeId}`);
    },
    [navigate]
  );

  const goBackArea = useCallback((): string | null => {
    const idx = (() => {
      for (let i = historyStack.length - 1; i >= 0; i--) {
        if (historyStack[i] !== currentIdRef.current && nodeById.has(historyStack[i])) {
          return i;
        }
      }
      return -1;
    })();
    if (idx === -1) return null;

    const prevId = historyStack[idx];
    isGoingBackRef.current = true;
    setHistoryStack((stack) => stack.slice(0, idx));
    currentIdRef.current = prevId;
    navigate(`/virtual-tour/${prevId}`);
    return prevId;
  }, [historyStack, navigate]);

  // Keep ref in sync on browser Back/Forward navigation.
  useEffect(() => {
    currentIdRef.current = resolvedNodeId;
  }, [resolvedNodeId]);

  return {
    currentNode,
    currentNodeId: resolvedNodeId,
    previousNode,
    canGoBack: Boolean(previousNode),
    recordNodeChange,
    navigateToNode,
    goBackArea,
  };
}
