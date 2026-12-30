import { useState, type FormEvent } from "react";
import { useAuth } from "../hooks/useAuth";
import { commentService } from "../services/commentService";
import type { Comment, User } from "../types/models";
import { canManageComment } from "../utils/permissions";

interface TaskCommentsProps {
  taskId: string;
  users: User[];
  commentCount: number;
}

export const TaskComments = ({
  taskId,
  users,
  commentCount,
}: TaskCommentsProps) => {
  const { user } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);
  const [content, setContent] = useState("");
  const [comments, setComments] = useState<Comment[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  const handleToggle = async () => {
    if (isExpanded) {
      setIsExpanded(false);
      return;
    }

    setIsExpanded(true);

    if (hasLoaded) {
      return;
    }

    setIsLoading(true);
    setLoadError(null);

    try {
      const nextComments = await commentService.list(taskId);
      setComments(nextComments);
      setHasLoaded(true);
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Unable to load comments",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedContent = content.trim();

    if (!trimmedContent) {
      return;
    }

    setIsCreating(true);
    setCreateError(null);

    try {
      const comment = await commentService.create(taskId, {
        content: trimmedContent,
      });
      setComments((current) => [comment, ...current]);
      setContent("");
    } catch (error) {
      setCreateError(
        error instanceof Error ? error.message : "Unable to create comment",
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleEdit = (comment: Comment) => {
    setEditingCommentId(comment._id);
    setEditingContent(comment.content);
    setActionError(null);
  };

  const handleSaveEdit = async (commentId: string) => {
    const trimmedContent = editingContent.trim();

    if (!trimmedContent) {
      return;
    }

    setActionError(null);

    try {
      const updatedComment = await commentService.update(taskId, commentId, {
        content: trimmedContent,
      });
      setComments((current) =>
        current.map((comment) =>
          comment._id === commentId ? updatedComment : comment,
        ),
      );
      setEditingCommentId(null);
      setEditingContent("");
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Unable to update comment",
      );
    }
  };

  const handleDelete = async (commentId: string) => {
    setActionError(null);

    try {
      await commentService.delete(taskId, commentId);
      setComments((current) =>
        current.filter((comment) => comment._id !== commentId),
      );
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Unable to delete comment",
      );
    }
  };

  return (
    <>
      <button
        className="rounded-[10px] border border-slate-200 px-4 py-2 text-sm font-normal text-ink transition hover:bg-slate-50 active:opacity-70"
        onClick={() => void handleToggle()}
        type="button"
      >
        {isExpanded ? "Hide Comments" : `Show Comments (${commentCount})`}
      </button>

      {isExpanded ? (
        <div className="rounded-3xl border border-slate-200 p-4">
          <form
            className="space-y-3"
            onSubmit={(event) => void handleSubmit(event)}
          >
            <textarea
              className="min-h-24 w-full rounded-2xl border border-slate-200 px-4 py-3 transition hover:border-slate-300"
              disabled={isCreating}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Add a comment"
              value={content}
            />
            <button
              className="rounded-[10px] bg-ink px-4 py-2 text-sm font-medium text-white transition hover:opacity-80 active:opacity-70"
              disabled={isCreating}
              type="submit"
            >
              {isCreating ? "Adding..." : "Add Comment"}
            </button>
          </form>

          {createError ? (
            <p className="mt-3 text-sm text-danger">{createError}</p>
          ) : null}

          {isLoading ? (
            <p className="mt-4 text-sm text-slate-500">Loading comments...</p>
          ) : null}

          {loadError ? (
            <p className="mt-4 text-sm text-danger">{loadError}</p>
          ) : null}

          {actionError ? (
            <p className="mt-4 text-sm text-danger">{actionError}</p>
          ) : null}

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
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-ink">
                        {authorName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {new Date(comment.createdAt).toLocaleString()}
                      </p>
                    </div>

                    {canManageComment(user, comment) ? (
                      <div className="flex gap-2">
                        {editingCommentId !== comment._id ? (
                          <button
                            className="text-sm text-ink hover:underline"
                            onClick={() => handleEdit(comment)}
                            type="button"
                          >
                            Edit
                          </button>
                        ) : null}
                        <button
                          className="text-sm text-danger hover:underline"
                          onClick={() => void handleDelete(comment._id)}
                          type="button"
                        >
                          Delete
                        </button>
                      </div>
                    ) : null}
                  </div>

                  <div className="mt-2">
                    {editingCommentId === comment._id ? (
                      <div className="flex-1 space-y-2">
                        <input
                          className="w-full rounded-2xl border border-slate-200 px-4 py-2"
                          onChange={(event) =>
                            setEditingContent(event.target.value)
                          }
                          value={editingContent}
                        />
                        <button
                          className="rounded-[10px] bg-ink px-3 py-1 text-sm font-medium text-white"
                          onClick={() => void handleSaveEdit(comment._id)}
                          type="button"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <p className="text-sm text-slate-600">
                        {comment.content}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </>
  );
};
