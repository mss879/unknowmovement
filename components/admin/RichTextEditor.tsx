"use client";

import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { useCallback, useEffect, useState } from "react";

/**
 * Rich text editor for product descriptions (Tiptap).
 *
 * The editor writes HTML into a hidden input so the whole thing posts as
 * part of a normal <form> Server Action — no client fetch, no JSON API.
 *
 * The toolbar is intentionally short. Everything offered here survives
 * lib/sanitize.ts; anything it doesn't offer would be stripped on save
 * anyway, so offering it would be a lie.
 */
export function RichTextEditor({
  name,
  defaultValue = "",
  placeholder = "Describe the product…",
}: {
  name: string;
  defaultValue?: string;
  placeholder?: string;
}) {
  const [html, setHtml] = useState(defaultValue);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        // Nothing renders these and the sanitiser strips them — don't
        // offer what we'd only throw away.
        codeBlock: false,
        code: false,
      }),
      Link.configure({
        openOnClick: false,
        autolink: false,
        protocols: ["http", "https", "mailto"],
      }),
      Placeholder.configure({ placeholder }),
    ],
    content: defaultValue,
    // Tiptap renders on the client only; without this Next warns about an
    // SSR/CSR mismatch on first paint.
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "um-rich min-h-[220px] max-w-none px-4 py-3 focus:outline-none [&_p]:my-0 [&>*+*]:mt-3",
      },
    },
    onUpdate: ({ editor: e }) => {
      const next = e.getHTML();
      // Tiptap's "empty" is "<p></p>". Post an empty string so the action
      // stores NULL rather than a paragraph of nothing.
      setHtml(e.isEmpty ? "" : next);
    },
  });

  if (!editor) {
    return (
      <div className="border border-line bg-white">
        <div className="h-10 border-b border-line bg-stone/30" />
        <div className="min-h-[220px] px-4 py-3 text-sm text-fog">Loading editor…</div>
        <input type="hidden" name={name} value={defaultValue} readOnly />
      </div>
    );
  }

  return (
    <div className="border border-line bg-white focus-within:border-ink">
      <Toolbar editor={editor} />
      <EditorContent editor={editor} />
      <input type="hidden" name={name} value={html} readOnly />
    </div>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  // Toolbar button state depends on the cursor, which React has no reason
  // to re-render for. Subscribe to the editor's own transactions instead.
  const [, force] = useState(0);
  useEffect(() => {
    const rerender = () => force((n) => n + 1);
    editor.on("transaction", rerender);
    editor.on("selectionUpdate", rerender);
    return () => {
      editor.off("transaction", rerender);
      editor.off("selectionUpdate", rerender);
    };
  }, [editor]);

  const setLink = useCallback(() => {
    const previous = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Link URL (https:// or mailto:)", previous ?? "https://");

    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    if (!/^(https?:|mailto:)/i.test(url)) {
      window.alert("Links must start with https://, http:// or mailto:");
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }, [editor]);

  return (
    <div className="flex flex-wrap items-center gap-1 border-b border-line bg-stone/30 px-2 py-1.5">
      <Btn active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()} label="Bold">
        <span className="font-bold">B</span>
      </Btn>
      <Btn active={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()} label="Italic">
        <span className="italic">I</span>
      </Btn>
      <Btn active={editor.isActive("strike")} onClick={() => editor.chain().focus().toggleStrike().run()} label="Strikethrough">
        <span className="line-through">S</span>
      </Btn>

      <Divider />

      {([2, 3, 4] as const).map((level) => (
        <Btn
          key={level}
          active={editor.isActive("heading", { level })}
          onClick={() => editor.chain().focus().toggleHeading({ level }).run()}
          label={`Heading ${level}`}
        >
          H{level}
        </Btn>
      ))}

      <Divider />

      <Btn active={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()} label="Bullet list">
        • List
      </Btn>
      <Btn active={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()} label="Numbered list">
        1. List
      </Btn>
      <Btn active={editor.isActive("blockquote")} onClick={() => editor.chain().focus().toggleBlockquote().run()} label="Quote">
        ❝
      </Btn>

      <Divider />

      <Btn active={editor.isActive("link")} onClick={setLink} label="Add link">
        Link
      </Btn>
      <Btn onClick={() => editor.chain().focus().setHorizontalRule().run()} label="Divider">
        —
      </Btn>

      <Divider />

      <Btn onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()} label="Clear formatting">
        Clear
      </Btn>
    </div>
  );
}

function Btn({
  active,
  onClick,
  label,
  children,
}: {
  active?: boolean;
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      aria-pressed={active}
      className={`min-w-8 px-2 py-1 text-xs transition-colors ${
        active ? "bg-ink text-paper" : "text-fog hover:bg-line/40 hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <span className="mx-1 h-4 w-px bg-line" />;
}
