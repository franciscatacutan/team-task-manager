import { Link } from "react-router";
import ArchiveBadge from "@/common/components/ArchiveBadge";
import { ArrowUpRight, CalendarDays, FolderKanban } from "lucide-react";

import { formatDateTimeShort } from "../../../common/utils/dateFormatter";
import { Avatar, AvatarFallback } from "../../../components/ui/avatar";
import { Card, CardContent } from "../../../components/ui/card";
import type { Project } from "../types/project.types";
import {
  ProjectStatusLabel,
  ProjectStatusStyles,
} from "../constants/projectStatus.constants";

interface Props {
  project: Project;
  teamKey: string;
}

export default function ProjectCard({ project, teamKey }: Props) {
  const owner = project.owner ?? project.createdBy;
  const ownerName = `${owner.firstName} ${owner.lastName}`;

  return (
    <Link
      to={`/teams/${teamKey}/projects/${project.key}`}
      className="block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Card className="group cursor-pointer overflow-hidden transition-shadow hover:ring-primary/50 hover:shadow-raised">
        <CardContent className="flex flex-col h-full justify-around space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <div className="rounded-lg bg-accent p-2 text-accent-foreground">
                <FolderKanban className="h-3.5 w-3.5" />
              </div>

              <div className="min-w-0 space-y-1">
                <h3 className="line-clamp-2 text-sm font-semibold leading-5 text-foreground">
                  {project.name}
                  <ArchiveBadge
                    archived={Boolean(project.deletedAt || project.readOnly)}
                  />
                </h3>
              </div>
            </div>

            <span className={ProjectStatusStyles[project.status]}>
              {ProjectStatusLabel[project.status]}
            </span>
          </div>

          <p className="line-clamp-2 text-[13px] leading-5 text-muted-foreground">
            {project.description?.trim() ||
              "No description provided for this project."}
          </p>

          <div className="space-y-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-2 ">
              <span className="inline-flex items-center gap-1 rounded-full bg-muted/25 ">
                <CalendarDays className="h-3 w-3" />
                Last Activity: {formatDateTimeShort(project.lastActivityAt)}
              </span>
            </div>

            <div className="flex items-center gap-2 ">
              <span className="inline-flex items-center gap-1 rounded-full bg-muted/25 ">
                <CalendarDays className="h-3 w-3" />
                Created: {formatDateTimeShort(project.createdAt)}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-border pt-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <Avatar className="h-6 w-6 ring-1 ring-border/60">
                <AvatarFallback className="text-[10px]">
                  {owner.firstName?.[0]}
                  {owner.lastName?.[0]}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0">
                <div className="text-xs font-medium text-muted-foreground">
                  Owner
                </div>
                <div className="truncate text-[13px] font-medium text-foreground">
                  {ownerName}
                </div>
              </div>
            </div>

            <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition group-hover:text-foreground" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
