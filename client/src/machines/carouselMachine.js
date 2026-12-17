/**
 * Bundled Finite State Machine for the click-interactive Photo Carousel.
 */

export const CAROUSEL_STATES = {
  IDLE: 'idle',
  TRANSITIONING: 'transitioning',
};

export const CAROUSEL_EVENTS = {
  NEXT: 'NEXT',
  PREV: 'PREV',
  GOTO: 'GOTO',
  SETTLE: 'SETTLE',
  PAUSE: 'PAUSE',
  RESUME: 'RESUME',
  TOGGLE_AUTOPLAY: 'TOGGLE_AUTOPLAY',
};

export function getWrappedIndex(index, total) {
  if (total <= 0) return 0;
  return ((index % total) + total) % total;
}

export function getShortestDirection(fromIndex, toIndex, total) {
  if (total <= 1 || fromIndex === toIndex) return 1;
  const forwardSteps = getWrappedIndex(toIndex - fromIndex, total);
  const backwardSteps = getWrappedIndex(fromIndex - toIndex, total);
  return forwardSteps <= backwardSteps ? 1 : -1;
}

export function createInitialCarouselState(totalSlides, initialIndex = 0) {
  return {
    status: CAROUSEL_STATES.IDLE,
    index: getWrappedIndex(initialIndex, totalSlides),
    direction: 1,
    totalSlides,
    isAutoplay: true,
    isHoverPaused: false,
  };
}

const TRANSITIONS = {
  [CAROUSEL_STATES.IDLE]: {
    [CAROUSEL_EVENTS.NEXT]: true,
    [CAROUSEL_EVENTS.PREV]: true,
    [CAROUSEL_EVENTS.GOTO]: true,
    [CAROUSEL_EVENTS.PAUSE]: true,
    [CAROUSEL_EVENTS.RESUME]: true,
    [CAROUSEL_EVENTS.TOGGLE_AUTOPLAY]: true,
  },
  [CAROUSEL_STATES.TRANSITIONING]: {
    [CAROUSEL_EVENTS.SETTLE]: true,
    [CAROUSEL_EVENTS.NEXT]: true,
    [CAROUSEL_EVENTS.PREV]: true,
    [CAROUSEL_EVENTS.GOTO]: true,
    [CAROUSEL_EVENTS.PAUSE]: true,
    [CAROUSEL_EVENTS.RESUME]: true,
    [CAROUSEL_EVENTS.TOGGLE_AUTOPLAY]: true,
  },
};

export function carouselReducer(state, event) {
  const allowed = TRANSITIONS[state.status]?.[event.type];
  if (!allowed || state.totalSlides <= 0) {
    return state;
  }

  switch (event.type) {
    case CAROUSEL_EVENTS.NEXT: {
      const nextIndex = getWrappedIndex(state.index + 1, state.totalSlides);
      return {
        ...state,
        status: CAROUSEL_STATES.TRANSITIONING,
        index: nextIndex,
        direction: 1,
      };
    }

    case CAROUSEL_EVENTS.PREV: {
      const prevIndex = getWrappedIndex(state.index - 1, state.totalSlides);
      return {
        ...state,
        status: CAROUSEL_STATES.TRANSITIONING,
        index: prevIndex,
        direction: -1,
      };
    }

    case CAROUSEL_EVENTS.GOTO: {
      const targetIndex = getWrappedIndex(event.index, state.totalSlides);
      if (targetIndex === state.index) {
        return state;
      }
      return {
        ...state,
        status: CAROUSEL_STATES.TRANSITIONING,
        index: targetIndex,
        direction: getShortestDirection(state.index, targetIndex, state.totalSlides),
      };
    }

    case CAROUSEL_EVENTS.SETTLE:
      return {
        ...state,
        status: CAROUSEL_STATES.IDLE,
      };

    case CAROUSEL_EVENTS.PAUSE:
      return {
        ...state,
        isHoverPaused: true,
      };

    case CAROUSEL_EVENTS.RESUME:
      return {
        ...state,
        isHoverPaused: false,
      };

    case CAROUSEL_EVENTS.TOGGLE_AUTOPLAY:
      return {
        ...state,
        isAutoplay: !state.isAutoplay,
      };

    default:
      return state;
  }
}
