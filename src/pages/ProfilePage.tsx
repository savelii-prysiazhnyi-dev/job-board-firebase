import { FormEvent, useState } from "react";
import { Loader2, Plus, Save, X } from "lucide-react";
import toast from "react-hot-toast";
import StatusBadge from "../components/StatusBadge.tsx";
import { updateUserProfile } from "../services/usersService.ts";
import { useAppStore } from "../store/useAppStore.ts";

export default function ProfilePage() {
  const user = useAppStore((s) => s.user);
  const setUser = useAppStore((s) => s.setUser);

  const [name, setName] = useState(user?.name ?? "");
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber ?? "");
  const [portfolio, setPortfolio] = useState(user?.portfolio ?? "");
  const [carrierObjective, setCarrierObjective] = useState(user?.carrierObjective ?? "");
  const [skills, setSkills] = useState<string[]>(user?.skills ?? []);
  const [skillInput, setSkillInput] = useState("");
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed || skills.includes(trimmed)) return;
    setSkills((prev) => [...prev, trimmed]);
    setSkillInput("");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updates = {
        name: name.trim(),
        phoneNumber: phoneNumber.trim(),
        portfolio: portfolio.trim(),
        carrierObjective: carrierObjective.trim(),
        skills,
      };
      await updateUserProfile(user.id, updates);
      setUser({ ...user, ...updates });
      toast.success("Profile saved");
    } catch {
      toast.error("Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  const fieldClass =
    "w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-line-strong focus:outline-none";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-text-primary">Profile</h1>
          <p className="text-xs text-text-secondary">
            Information shared with hiring teams when you apply.
          </p>
        </div>
        <StatusBadge status={user.role} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-line bg-sidebar p-6 sm:p-7"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-text-secondary">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={fieldClass}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-text-secondary">Email</label>
            <input
              type="email"
              disabled
              value={user.email}
              className={`${fieldClass} cursor-not-allowed opacity-60`}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-text-secondary">Phone Number</label>
            <input
              type="tel"
              placeholder="+1 555 0199"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className={fieldClass}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-text-secondary">
              Portfolio / GitHub URL
            </label>
            <input
              type="url"
              placeholder="https://github.com/username"
              value={portfolio}
              onChange={(e) => setPortfolio(e.target.value)}
              className={fieldClass}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-text-secondary">Bio / Objective</label>
          <textarea
            rows={4}
            placeholder="Summarize your engineering focus and experience..."
            value={carrierObjective}
            onChange={(e) => setCarrierObjective(e.target.value)}
            className={fieldClass}
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-medium text-text-secondary">Skills</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addSkill();
                }
              }}
              placeholder="Add skill (e.g. TypeScript, React, Firebase)"
              className={fieldClass}
            />
            <button
              type="button"
              onClick={addSkill}
              className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-3 py-2 text-xs font-medium text-text-primary hover:bg-surface-hover"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </div>

          {skills.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-xs text-text-primary"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => setSkills((prev) => prev.filter((s) => s !== skill))}
                    className="text-text-muted hover:text-text-primary"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end border-t border-line pt-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-text-primary px-4 py-2 text-xs font-semibold text-rail transition hover:bg-white disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            <span>Save Profile</span>
          </button>
        </div>
      </form>
    </div>
  );
}
