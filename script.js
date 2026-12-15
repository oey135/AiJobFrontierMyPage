const menuToggle = document.querySelector(".menu-toggle");
const mobileMenu = document.querySelector("#mobile-menu");
const endpointButtons = document.querySelectorAll(".endpoint");
const sendRequestButton = document.querySelector(".send-request");
const responsePanel = document.querySelector(".response-panel");
const responseBody = document.querySelector("[data-response-body]");
const responseStatus = document.querySelector("[data-response-status]");
const requestCount = document.querySelector("[data-request-count]");
const responseTime = document.querySelector("[data-response-time]");
const siteHeader = document.querySelector(".site-header");
const navigationLinks = document.querySelectorAll(".desktop-nav a, .mobile-menu a");
const pageSections = document.querySelectorAll("main section[id]");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

let scrollUpdateScheduled = false;
const updateHeaderOnScroll = () => {
  if (scrollUpdateScheduled) return;
  scrollUpdateScheduled = true;
  window.requestAnimationFrame(() => {
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 24);
    scrollUpdateScheduled = false;
  });
};

window.addEventListener("scroll", updateHeaderOnScroll, { passive: true });
updateHeaderOnScroll();

const mockResponses = {
  health: {
    status: "ok",
    message: "서버가 정상적으로 작동 중입니다.",
  },
  projects: {
    items: [
      "지하철 마스터",
      "Weave",
      "MyTracker",
      "Lunch Pass",
      "이웃집 판다",
      "트로이",
      "SDSD",
      "js4cut",
    ],
    message: "김서연의 프로젝트 목록입니다.",
  },
  profile: {
    name: "김서연",
    englishName: "KIM SEO YEON",
    school: "미림마이스터고등학교",
    goal: "Backend Developer",
    message: "생각을 코드로 옮기는 개발자를 꿈꿉니다.",
  },
};

let selectedEndpoint = "health";
let requestTotal = 0;

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  mobileMenu.hidden = isExpanded;
});

mobileMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    mobileMenu.hidden = true;
  });
});

endpointButtons.forEach((button) => {
  button.addEventListener("click", () => {
    selectedEndpoint = button.dataset.endpoint;
    endpointButtons.forEach((endpointButton) => {
      const isSelected = endpointButton === button;
      endpointButton.classList.toggle("is-active", isSelected);
      endpointButton.setAttribute("aria-pressed", String(isSelected));
    });
  });
});

sendRequestButton.addEventListener("click", () => {
  sendRequestButton.disabled = true;
  responsePanel.classList.add("is-loading");
  responseStatus.textContent = "요청 중";

  window.setTimeout(() => {
    requestTotal += 1;
    responseBody.textContent = JSON.stringify(mockResponses[selectedEndpoint], null, 2);
    responseStatus.textContent = "200 OK";
    requestCount.textContent = String(requestTotal);
    responseTime.textContent = new Intl.DateTimeFormat("ko-KR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(new Date());
    responsePanel.classList.remove("is-loading");
    sendRequestButton.disabled = false;
  }, 420);
});

document.querySelector("[data-year]").textContent = new Date().getFullYear();

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const currentSection = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!currentSection) return;

      navigationLinks.forEach((link) => {
        const isCurrent = link.getAttribute("href") === `#${currentSection.target.id}`;
        link.classList.toggle("is-current", isCurrent);
        if (isCurrent) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    },
    { rootMargin: "-25% 0px -65% 0px", threshold: [0, 0.25, 0.5, 0.75] },
  );
  pageSections.forEach((section) => sectionObserver.observe(section));

  if (!motionPreference.matches) {
    const revealElements = document.querySelectorAll(
      ".section-label, .about-content, .facts, .profile-heading, .profile-group, .work-heading, .project-card, .career-heading, .timeline-item, .demo-heading, .api-console, .contact-kicker, .contact h2, .contact-button, .social-links",
    );
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );

    revealElements.forEach((element, index) => {
      element.classList.add("reveal");
      element.style.setProperty("--reveal-order", String(index % 4));
      revealObserver.observe(element);
    });
  }
}

const networkCanvas = document.querySelector(".network-canvas");
const hero = document.querySelector(".hero");
const networkContext = networkCanvas.getContext("2d");

if (networkContext) {
  let canvasWidth = 0;
  let canvasHeight = 0;
  let nodes = [];
  let pointer = null;
  let heroIsVisible = true;
  let animationFrame = 0;

  const resizeNetwork = () => {
    const bounds = networkCanvas.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvasWidth = bounds.width;
    canvasHeight = bounds.height;
    networkCanvas.width = Math.round(canvasWidth * pixelRatio);
    networkCanvas.height = Math.round(canvasHeight * pixelRatio);
    networkContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    nodes = Array.from({ length: 28 }, () => ({
      x: Math.random() * canvasWidth,
      y: Math.random() * canvasHeight,
      speedX: (Math.random() - 0.5) * 0.22,
      speedY: (Math.random() - 0.5) * 0.22,
      phase: Math.random() * Math.PI * 2,
    }));
    if (motionPreference.matches) drawNetwork(false);
  };

  const drawNetwork = (animate) => {
    networkContext.clearRect(0, 0, canvasWidth, canvasHeight);
    nodes.forEach((node) => {
      if (animate) {
        node.x += node.speedX;
        node.y += node.speedY;
        node.phase += 0.012;
        if (node.x < 0 || node.x > canvasWidth) node.speedX *= -1;
        if (node.y < 0 || node.y > canvasHeight) node.speedY *= -1;
      }

      if (pointer && !motionPreference.matches) {
        const dx = node.x - pointer.x;
        const dy = node.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance > 0 && distance < 110) {
          node.x += (dx / distance) * 0.7;
          node.y += (dy / distance) * 0.7;
        }
      }
    });

    nodes.forEach((node, index) => {
      for (let nextIndex = index + 1; nextIndex < nodes.length; nextIndex += 1) {
        const nextNode = nodes[nextIndex];
        const distance = Math.hypot(node.x - nextNode.x, node.y - nextNode.y);
        if (distance > 145) continue;
        networkContext.beginPath();
        networkContext.moveTo(node.x, node.y);
        networkContext.lineTo(nextNode.x, nextNode.y);
        networkContext.strokeStyle = `rgba(211, 255, 99, ${(1 - distance / 145) * 0.22})`;
        networkContext.lineWidth = 1;
        networkContext.stroke();
      }

      const radius = 1.2 + (animate ? (Math.sin(node.phase) + 1) * 0.65 : 0);
      networkContext.beginPath();
      networkContext.arc(node.x, node.y, radius, 0, Math.PI * 2);
      networkContext.fillStyle = "rgba(224, 255, 157, 0.9)";
      networkContext.fill();
    });
  };

  const animateNetwork = () => {
    if (!heroIsVisible || document.hidden || motionPreference.matches) return;
    drawNetwork(true);
    animationFrame = window.requestAnimationFrame(animateNetwork);
  };

  const startNetwork = () => {
    window.cancelAnimationFrame(animationFrame);
    if (!motionPreference.matches && heroIsVisible && !document.hidden) {
      animationFrame = window.requestAnimationFrame(animateNetwork);
    } else {
      drawNetwork(false);
    }
  };

  hero.addEventListener("pointermove", (event) => {
    const bounds = networkCanvas.getBoundingClientRect();
    pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
  });
  hero.addEventListener("pointerleave", () => {
    pointer = null;
  });
  window.addEventListener("resize", () => {
    resizeNetwork();
    startNetwork();
  });
  document.addEventListener("visibilitychange", startNetwork);
  motionPreference.addEventListener("change", startNetwork);
  resizeNetwork();

  if ("IntersectionObserver" in window) {
    const heroObserver = new IntersectionObserver(([entry]) => {
      heroIsVisible = entry.isIntersecting;
      startNetwork();
    });
    heroObserver.observe(hero);
  }
  startNetwork();
}
