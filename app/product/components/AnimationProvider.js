"use client";

import useRevealHeading from "../hooks/useRevealHeading";
import useRevealUp from "../../_shared/hooks/useRevealUp";
import useSplitReveal from "../../_shared/hooks/useSplitReveal";

export default function AnimationProvider() {
    useRevealHeading();
    useRevealUp();
    useSplitReveal();

    return null;
}