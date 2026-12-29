import { CircleCheck, FolderKanban } from "lucide-react";
import "./AuthIllustration.css";

export default function AuthIllustration() {
  return (
    <aside
      aria-hidden="true"
      className="auth-sky m-4 ml-0 hidden items-center justify-center overflow-hidden rounded-3xl lg:flex"
    >
      <div className="relative @container aspect-[700/768] w-full max-w-[clamp(32rem,calc((100dvh-2rem)*700/768),54rem)]">
        {/* The ridges extend past the viewBox to fill wide and tall panels. */}
        <svg
          className="absolute inset-0 w-full overflow-visible"
          viewBox="0 0 700 768"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="auth-wing" x2=".8" y2="1">
              <stop stopColor="#719bff" />
              <stop offset="1" stopColor="#2448d3" />
            </linearGradient>
            <linearGradient id="auth-paper" x2=".2" y2=".9">
              <stop stopColor="#fff" />
              <stop offset="1" stopColor="#c1ddff" />
            </linearGradient>
            <path
              id="auth-pine"
              d="M0 0l-8 24 4-2-8 19 5-3-9 23 14-3v9h4v-9l14 3-9-23 5 3-8-19 4 2Z"
            />
          </defs>
          <circle cx="542" cy="370" r="113" fill="var(--sun)" />
          <g fill="var(--mist)">
            <path d="M-123 444L-40 436q23-31 66-31 30-47 89-12 48-3 75 21l54 7-285 17M516 455q19-13 55-12 19-25 58-19 27-46 97-37q46-2 84 40Z" />
            <path d="M365 302q10-11 26-10 15-21 46-4l44 6Z" />
          </g>
          <path
            fill="var(--far)"
            d="M-1800 470 -220 419 -138 464 -86 433 0 475 86 517 138 500 247 569 370 511 406 530 506 477 567 504 700 430 791 477 884 390 2500 437V768H-1800Z"
          />
          <path
            fill="var(--ridge)"
            d="M-1800 478 -146 503 -90 462 0 514 168 620 279 586 346 600 449 548 510 566 633 483 700 508 812 481 890 525 2500 495V768H-1800Z"
          />
          <path
            fill="var(--fold)"
            d="M633 483 568 569 503 609 603 588 730 514 700 508Z"
          />
          <path
            fill="var(--near)"
            d="M-1800 530 -192 519 -102 557 -52 526 0 545 115 589 174 644 285 670 428 642 589 587 700 561 820 509 2500 523V768H-1800Z"
          />
          <path
            fill="var(--water)"
            d="M272 664 514 626 400 665 586 681 380 740 126 733 388 684Z"
          />
          <g fill="var(--front)">
            <path d="M-1800 509 -198 553 -100 565 0 617 121 653 174 692 323 722 418 750 700 628 805 560 2500 538V2400H-1800Z" />
            <use href="#auth-pine" transform="translate(4 506) scale(2)" />
            <use href="#auth-pine" transform="translate(40 574) scale(1.3)" />
            <use href="#auth-pine" transform="translate(66 604) scale(1)" />
            <use href="#auth-pine" transform="translate(102 567) scale(1.65)" />
            <use href="#auth-pine" transform="translate(133 622) scale(1)" />
            <use href="#auth-pine" transform="translate(170 652) scale(0.8)" />
            <use href="#auth-pine" transform="translate(185 661) scale(0.65)" />
            <use href="#auth-pine" transform="translate(219 675) scale(0.6)" />
            <use href="#auth-pine" transform="translate(252 679) scale(0.7)" />
            <use href="#auth-pine" transform="translate(571 652) scale(0.8)" />
            <use href="#auth-pine" transform="translate(609 610) scale(1.1)" />
            <use href="#auth-pine" transform="translate(655 554) scale(1.6)" />
            <use href="#auth-pine" transform="translate(688 511) scale(2.2)" />
          </g>
          <path
            d="M144 359C-30 589 337 613 237 479C183 410 145 578 327 471"
            fill="none"
            stroke="var(--dash)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="7 10"
          />
          <g strokeLinejoin="round" strokeWidth="1.5">
            <path
              fill="#172e93"
              stroke="#172e93"
              d="M322 437 336 524 575 281Z"
            />
            <path
              fill="url(#auth-paper)"
              stroke="#fff"
              d="M187 398 575 281 322 437Z"
            />
            <path
              fill="#86adff"
              stroke="#86adff"
              d="M322 437 336 524 368 448 575 281Z"
            />
            <path
              fill="url(#auth-wing)"
              stroke="#4970ec"
              d="M368 448 476 496 575 281Z"
            />
            <path
              d="M368 448 575 281 476 496"
              fill="none"
              stroke="#cce6ff"
              strokeWidth="2"
            />
          </g>
        </svg>
        <div className="absolute inset-x-0 top-[7%] text-center">
          <p className="text-[7cqw] leading-none font-semibold tracking-tight">
            Big ideas take off
            <br />
            <span className="text-[#2955cd] dark:text-[#a7c7ff]">
              together.
            </span>
          </p>
          <p className="mt-[2.7cqw] text-[2.5cqw]">
            See who’s working on what and what’s due next.
          </p>
        </div>
        <div className="auth-note absolute top-[32%] left-[9%] w-[31%] -rotate-4">
          <div className="flex items-center gap-[1cqw] text-primary">
            <FolderKanban className="size-[2.5cqw]" />
            Atlas mobile launch
          </div>
          <strong className="mt-[1cqw] mb-[1.4cqw] block text-[2.4cqw] text-foreground">
            Review launch copy
          </strong>
          <div className="flex items-center gap-[1cqw]">
            <span className="grid size-[3.8cqw] place-items-center rounded-full bg-orange-100 text-[1.5cqw] font-semibold text-orange-900 dark:bg-orange-950 dark:text-orange-200">
              MR
            </span>
            Maya Reyes
          </div>
        </div>
        <div className="auth-note absolute right-[7%] bottom-[18.6%] flex rotate-2 items-center gap-[1.7cqw]">
          <CircleCheck className="size-[3.4cqw] text-success" />
          <div>
            <strong className="block text-[2.4cqw] text-foreground">
              Launch copy reviewed
            </strong>
            Maya marked the task done
          </div>
        </div>
      </div>
    </aside>
  );
}
