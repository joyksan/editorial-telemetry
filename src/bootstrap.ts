// Vite loads the app styles with this async entry before mounting React.
void import("./main").catch((error: unknown) => {
  const message = document.getElementById("boot-error");
  const retry = document.querySelector<HTMLAnchorElement>("#boot-retry");
  if (retry) {
    retry.href = window.location.href;
    retry.addEventListener("click", (event) => {
      event.preventDefault();
      window.location.reload();
    });
  }
  if (message) message.hidden = false;
  console.error("Could not load SYS.05", error);
});
