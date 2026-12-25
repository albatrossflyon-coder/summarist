"use client";

import { useDispatch } from "react-redux";
import { openAuthModal } from "@/store/authModalSlice";

export default function Navbar() {
  const dispatch = useDispatch();

  return (
    <nav className="nav">
      <div className="nav__wrapper">
        <figure className="nav__img--mask">
          <img className="nav__img" src="/assets/logo.png" alt="logo" />
        </figure>
        <ul className="nav__list--wrapper">
          <li>
            <button
              type="button"
              className="nav__list nav__list--login"
              onClick={() => dispatch(openAuthModal("login"))}
            >
              Login
            </button>
          </li>
          <li className="nav__list nav__list--mobile">About</li>
          <li className="nav__list nav__list--mobile">Contact</li>
          <li className="nav__list nav__list--mobile">Help</li>
        </ul>
      </div>
    </nav>
  );
}
