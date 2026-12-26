"use client";

import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Markdown from "@/components/markdown";
import { anchoredId, IMAGE_SCHEME } from "@/features/images/rules";
import InlinePicture from "@/features/images/components/inline_picture";
import ChatWidget from "@/features/widgets/components/chat_widget";
import { whenDrawn } from "../when_drawn";
import type { OpenedImage } from "@/features/images/types";
import type { Dictionary } from "@/i18n/en";
import type { Locale } from "@/i18n/config";

export interface PrintViewOptions {
  t: Dictionary;
  locale: Locale;
  title: string;
  icon: string;
  /** The day, already written out for the reader's locale. */
  day: string;
  content: string;
  pictures: OpenedImage[];
  /** Called once the print dialog has closed, printed or not. */
  onDone: () => void;
}

/**
 * The entry as it should look on paper, put in the page only to be printed.
 *
 * It is the same window on purpose: a new tab or an iframe would be one more
 * place the opened words were handed to. The browser's own dialog is what
 * turns it into a PDF, so no file is made here.
 */
export default function PrintView(options: PrintViewOptions) {
  const { locale, t, pictures, onDone } = options;
  const root = useRef<HTMLElement>(null);
  const draw = useCallback(
    (encoded: string) => <ChatWidget encoded={encoded} locale={locale} place="entry" t={t} />,
    [locale, t],
  );
  const renderImage = useCallback(
    (url: string, alt: string) => (
      <InlinePicture
        alt={alt}
        image={pictures.find((image) => image.id === anchoredId(url))}
        loading={false}
        t={t}
      />
    ),
    [pictures, t],
  );

  useEffect(() => {
    if (!root.current) {
      return undefined;
    }

    let gone = false;

    window.addEventListener("afterprint", onDone, { once: true });
    void whenDrawn(root.current).then(() => {
      if (!gone) {
        window.print();
      }
    });

    return () => {
      gone = true;
      window.removeEventListener("afterprint", onDone);
    };
  }, [onDone]);

  return createPortal(
    <article className="p-8" data-print-root ref={root}>
      <h1 className="font-serif text-2xl font-semibold">
        {[options.icon, options.title].filter((part) => part !== "").join(" ")}
      </h1>
      <p className="mb-6 text-sm text-muted">{options.day}</p>
      <Markdown place="entry" renderImage={renderImage} scheme={IMAGE_SCHEME} widget={draw}>
        {options.content}
      </Markdown>
    </article>,
    document.body,
  );
}
