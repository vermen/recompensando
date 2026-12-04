-- Recompensando — aprobación parcial de solicitudes (SPEC 20).
-- Cada acción solicitada conserva su propio estado de revisión.

create type public.point_request_item_status as enum ('pending', 'approved', 'rejected');

alter table public.point_request_items
  add column status public.point_request_item_status not null default 'pending';

-- Las solicitudes ya revisadas heredan su estado en cada acción.
update public.point_request_items as items
set status = case requests.status
               when 'approved' then 'approved'::public.point_request_item_status
               when 'rejected' then 'rejected'::public.point_request_item_status
               else 'pending'::public.point_request_item_status
             end
from public.point_requests as requests
where requests.id = items.request_id;
