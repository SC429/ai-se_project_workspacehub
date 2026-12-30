import { useState, type FormEvent } from "react";
import type { Comment, User } from "../types/models";

interface TaskCommentsProps {
  taskId: string;
  users: User[];
}

const mockComments: Comment[] = [
  {
    _id: "comment-1",
    organizationId: "organization-1",
    taskId: "task-201",
    authorId: "user-42",
    content: "I added the latest copy for review.",
    createdAt: "2026-10-13T10:30:00.000Z",
    updatedAt: "2026-10-13T10:30:00.000Z",
  },
  {
    _id: "comment-2",
    organizationId: "organization-1",
    taskId: "task-201",
    authorId: "deleted-user",
    content: "The previous version has been archived.",
    createdAt: "2026-10-13T11:00:00.000Z",
    updatedAt: "2026-10-13T11:00:00.000Z",
  },
];

export const TaskComments = ({ taskId, users }: TaskCommentsProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [content, setContent] = useState("");
  const [comments, setComments] = useState<Comment[]>(() =>
    mockComments.filter((comment) => comment.taskId === taskId),
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedContent = content.trim();

    if (!trimmedContent) {
      return;
    }

    const now = new Date().toISOString();
    setComments((current) => [
      {
        _id: `comment-${Date.now()}`,
        organizationId: "organization-1",
        taskId,
        authorId: users[0]?._id ?? "unknown-author",
        content: trimmedContent,
        createdAt: now,
        updatedAt: now,
      },
      ...current,
    ]);
    setContent("");
  };

  return (
    <>
      <button
        className="rounded-[10px] border border-slate-200 px-4 py-2 text-sm font-normal text-ink transition hover:bg-slate-50 active:opacity-70"
        onClick={() => setIsExpanded((current) => !current)}
        type="button"
      >
        {isExpanded ? "Hide Comments" : `Show Comments (${comments.length})`}
      </button>

      {isExpanded ? (
        <div className="rounded-3xl border border-slate-200 p-4">
          <form className="space-y-3" onSubmit={handleSubmit}>
            <textarea
              className="min-h-24 w-full rounded-2xl border border-slate-200 px-4 py-3 transition hover:border-slate-300"
              onChange={(event) => setContent(event.target.value)}
              placeholder="Add a comment"
              value={content}
            />
            <button
              className="rounded-[10px] bg-ink px-4 py-2 text-sm font-medium text-white transition hover:opacity-80 active:opacity-70"
              type="submit"
            >
              Add Comment
            </button>
          </form>

          <ul className="mt-4 space-y-3">
            {comments.map((comment) => {
              const author = users.find(
                (user) => user._id === comment.authorId,
              );
              const authorName = author
                ? `${author.firstName} ${author.lastName}`
                : "Unknown user";

              return (
                <li
                  className="rounded-2xl border border-slate-200 p-3"
                  key={comment._id}
                >
                  <p className="text-sm font-medium text-ink">{authorName}</p>
                  <p className="mt-1 text-sm text-slate-600">
                    {comment.content}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </>
  );
};
