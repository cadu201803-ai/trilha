-- TRILHA: banco de dados. Cole tudo no SQL Editor do Supabase e clique em Run.
-- O resultado final mostra o código do administrador, usado só para criar a SUA conta.
-- Pode rodar de novo sem perder dados.
begin;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.settings (
  id boolean primary key default true check (id),
  invite_code text not null default upper(substr(replace(gen_random_uuid()::text,'-',''),1,10)),
  owner_plan jsonb not null,
  owner_targets jsonb not null
);
-- Plano do PDF: entregue somente à PRIMEIRA conta criada (a sua).
insert into private.settings(owner_plan, owner_targets) values (
$plano${"advice":true,"pain":["Joelho","Lombar","Ombro"],"phases":[{"from":1,"to":2,"name":"Ramp-up","mode":"ramp","rir":"3-4","focus":"Reaprender a técnica, descobrir cargas e testar a tolerância das articulações."},{"from":3,"to":5,"name":"Base","mode":"full","rir":"2-3","focus":"Subir carga ou repetições toda semana."},{"from":6,"to":6,"name":"Deload","mode":"deload","rir":"4","focus":"Metade das séries e carga 10% menor, para dissipar a fadiga."},{"from":7,"to":11,"name":"Sobrecarga","mode":"over","rir":"1-2","focus":"Pico de estímulo, com 1 série extra nos 2 primeiros exercícios."},{"from":12,"to":12,"name":"Reavaliação","mode":"deload","rir":"4","focus":"Metade das séries. Compare medidas e cargas com o começo."}],"sessions":[{"id":"A","name":"Superior (força)","days":[1],"exercises":[{"name":"Supino reto na máquina","sets":3,"reps":"8-12","rir":"2","rest":120,"tip":"Escápulas para trás e para baixo; cotovelos a cerca de 45° do tronco.","compound":true},{"name":"Remada baixa, pegada neutra","sets":3,"reps":"8-12","rir":"2","rest":90,"tip":"Peito aberto; puxe os cotovelos ao quadril, sem balançar o tronco.","compound":true},{"name":"Supino inclinado com halteres (30°)","sets":3,"reps":"10-12","rir":"2","rest":90,"tip":"Inclinação baixa poupa o ombro; palmas levemente voltadas uma para a outra.","compound":true},{"name":"Puxada alta, pegada neutra","sets":3,"reps":"10-12","rir":"2","rest":90,"tip":"Comece baixando as escápulas; leve a barra até a clavícula.","compound":true},{"name":"Elevação lateral com halteres","sets":3,"reps":"12-15","rir":"1-2","rest":60,"tip":"Suba até a altura do ombro, cotovelo levemente flexionado, sem embalo."},{"name":"Tríceps na polia (corda)","sets":2,"reps":"10-15","rir":"1","rest":60,"tip":"Cotovelos colados ao corpo; abra a corda no final."},{"name":"Face pull","sets":3,"reps":"12-15","rir":"2","rest":60,"tip":"Puxe em direção ao rosto com rotação externa; ombros longe das orelhas."}]},{"id":"B","name":"Inferior (quadríceps)","days":[2],"exercises":[{"name":"Leg press 45°","sets":3,"reps":"8-12","rir":"2","rest":120,"tip":"Joelhos acompanham a ponta dos pés; desça só até a lombar permanecer colada ao encosto.","compound":true},{"name":"Cadeira flexora (sentado)","sets":3,"reps":"10-12","rir":"2","rest":90,"tip":"Quadril colado ao banco; volta controlada de 2-3 s."},{"name":"Cadeira extensora","sets":3,"reps":"10-15","rir":"1-2","rest":75,"tip":"Use somente a amplitude sem dor; pausa de 1 s no topo; não chute."},{"name":"Elevação pélvica (hip thrust)","sets":3,"reps":"8-12","rir":"2","rest":90,"tip":"Queixo recolhido, costelas para baixo; a força vem do glúteo, não da lombar.","compound":true},{"name":"Panturrilha sentado","sets":3,"reps":"10-15","rir":"1-2","rest":60,"tip":"Alongue embaixo e pause 1 s no topo."},{"name":"Prancha","sets":3,"reps":"30-45 s","rir":"2","rest":45,"tip":"Glúteo contraído, costelas para baixo; não deixe a lombar afundar."}]},{"id":"C","name":"Superior (volume)","days":[3],"note":"Para caber em 60 min, faça rosca + tríceps e voador + crucifixo inverso em superset.","exercises":[{"name":"Remada apoiada no peito","sets":3,"reps":"8-12","rir":"2","rest":90,"tip":"O apoio tira a carga da lombar; puxe os cotovelos para trás.","compound":true},{"name":"Desenvolvimento na máquina, pegada neutra","sets":3,"reps":"8-12","rir":"2","rest":120,"tip":"Costas coladas no encosto; pare antes de qualquer pinçamento no ombro.","compound":true,"risk":true},{"name":"Puxada supinada","sets":3,"reps":"8-12","rir":"2","rest":90,"tip":"Cotovelos para baixo e para os lados do tronco.","compound":true},{"name":"Voador (peck deck)","sets":3,"reps":"12-15","rir":"1-2","rest":60,"tip":"Cotovelos levemente flexionados; pare se a frente do ombro tracionar."},{"name":"Crucifixo inverso","sets":3,"reps":"12-15","rir":"1-2","rest":60,"tip":"Conduza com os cotovelos; sem encolher o trapézio."},{"name":"Rosca direta","sets":3,"reps":"10-12","rir":"1-2","rest":60,"tip":"Cotovelos fixos. Faça em superset com o tríceps."},{"name":"Tríceps francês na polia","sets":3,"reps":"10-12","rir":"1-2","rest":60,"tip":"Se o ombro incomodar, troque por tríceps testa com halteres."}]},{"id":"D","name":"Inferior (posterior)","days":[4],"note":"Se o terra romeno incomodar a lombar, troque por pull-through na polia.","exercises":[{"name":"Mesa flexora (deitado)","sets":3,"reps":"8-12","rir":"2","rest":90,"tip":"Quadril no banco; não levante o quadril para compensar."},{"name":"Terra romeno com halteres","sets":3,"reps":"8-12","rir":"2-3","rest":120,"tip":"Coluna neutra, quadril para trás, halteres rente à coxa; desça só até o joelho.","compound":true,"risk":true},{"name":"Leg press, pés altos e afastados","sets":3,"reps":"10-12","rir":"2","rest":90,"tip":"Pés altos reduzem a demanda no joelho; sacro sempre apoiado.","compound":true},{"name":"Cadeira abdutora","sets":3,"reps":"12-15","rir":"1-2","rest":60,"tip":"Tronco levemente inclinado à frente; controle a volta."},{"name":"Hiperextensão 45°","sets":2,"reps":"12-15","rir":"3","rest":60,"tip":"Suba até alinhar o corpo; não hiperestenda a lombar."},{"name":"Panturrilha em pé","sets":3,"reps":"10-15","rir":"1-2","rest":60,"tip":"Amplitude total, pausa de 1 s embaixo."},{"name":"Pallof press (polia)","sets":3,"reps":"10/lado","rir":"2","rest":45,"tip":"Resista à rotação; costelas para baixo."}]},{"id":"E","name":"Complemento + cardio","days":[5],"exercises":[{"name":"Cross-over na polia","sets":3,"reps":"12-15","rir":"1-2","rest":60,"tip":"Leve flexão de cotovelo; junte as mãos à frente do esterno."},{"name":"Remada unilateral com apoio","sets":2,"reps":"10-12","rir":"2","rest":75,"tip":"Joelho e mão no banco; coluna neutra, sem girar o tronco.","compound":true},{"name":"Elevação lateral na polia","sets":3,"reps":"12-15","rir":"1","rest":60,"tip":"Tensão constante; sem embalo."},{"name":"Face pull","sets":2,"reps":"12-15","rir":"2","rest":60,"tip":"Rotação externa no final, escápulas ativas."},{"name":"Rosca martelo","sets":3,"reps":"10-12","rir":"1-2","rest":60,"tip":"Punho neutro, cotovelos fixos."},{"name":"Tríceps corda","sets":3,"reps":"10-15","rir":"1","rest":60,"tip":"Extensão completa sem forçar o cotovelo."},{"name":"Prancha lateral","sets":3,"reps":"20-30 s/lado","rir":"2","rest":30,"tip":"Quadril alto, ombro empilhado sobre o cotovelo."},{"name":"Cardio zona 2: bicicleta ou elíptico","sets":1,"reps":"15-20 min","rir":"","rest":0,"tip":"Ritmo em que você consegue conversar. Evite corrida enquanto houver dor no joelho."}]}]}$plano$::jsonb, '{"water":3,"protein":190,"sleep":7,"steps":8000}'::jsonb) on conflict (id) do nothing;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 30),
  ready boolean not null default false,
  start_date date,
  weeks int not null default 12 check (weeks between 4 and 24),
  start_weight numeric check (start_weight between 30 and 350),
  goal_weight numeric check (goal_weight between 30 and 350),
  targets jsonb not null default '{"water":2,"sleep":7,"steps":7000}',
  plan jsonb not null default '{"pain":["Dor articular"],"phases":[],"sessions":[]}',
  check (octet_length(plan::text) < 100000 and octet_length(targets::text) < 1000)
);
create table if not exists public.days (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  data jsonb not null check (octet_length(data::text) < 30000),
  primary key (user_id, day)
);
-- Única tabela que os amigos enxergam: não contém peso, medidas nem dores.
create table if not exists public.ranking (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 30),
  xp int not null default 0 check (xp >= 0),
  streak int not null default 0 check (streak >= 0),
  last_day date,
  goal_pct int check (goal_pct between 0 and 100)
);

-- Ranking semanal, ligas e medalha da meta (também atualiza bancos da primeira versão).
alter table public.profiles
  add column if not exists gender text check (gender in ('m','f','n')),
  add column if not exists crowned date;
alter table public.ranking
  add column if not exists week_start date,
  add column if not exists week_xp int not null default 0 check (week_xp >= 0),
  add column if not exists prev_xp int not null default 0 check (prev_xp >= 0),
  add column if not exists league int not null default 0 check (league between 0 and 6),
  add column if not exists medal text check (medal in ('m','f','n'));

-- Administrador: a primeira conta. Ninguém consegue se promover, porque a coluna não é editável.
alter table public.profiles add column if not exists is_admin boolean not null default false;
update public.profiles set is_admin = true
where not exists (select 1 from public.profiles where is_admin)
  and id = (select u.id from auth.users u join public.profiles p on p.id = u.id order by u.created_at limit 1);

alter table public.profiles enable row level security;
alter table public.days enable row level security;
alter table public.ranking enable row level security;
revoke all on public.profiles, public.days, public.ranking from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (name, ready, start_date, weeks, start_weight, goal_weight, targets, plan, gender, crowned) on public.profiles to authenticated;
grant select, insert, update, delete on public.days to authenticated;
grant select on public.ranking to authenticated;
grant update (name, xp, streak, last_day, goal_pct, week_start, week_xp, prev_xp, league, medal) on public.ranking to authenticated;

drop policy if exists "ver o proprio perfil" on public.profiles;
create policy "ver o proprio perfil" on public.profiles for select to authenticated using (id = (select auth.uid()));
drop policy if exists "editar o proprio perfil" on public.profiles;
create policy "editar o proprio perfil" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
drop policy if exists "so os proprios dias" on public.days;
create policy "so os proprios dias" on public.days for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "turma ve o ranking" on public.ranking;
create policy "turma ve o ranking" on public.ranking for select to authenticated using (true);
drop policy if exists "editar a propria linha" on public.ranking;
create policy "editar a propria linha" on public.ranking for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  s private.settings%rowtype;
  n text := left(trim(coalesce(new.raw_user_meta_data->>'name','')),30);
begin
  select * into s from private.settings for update;
  if upper(trim(coalesce(new.raw_user_meta_data->>'invite',''))) <> s.invite_code then
    raise exception 'convite invalido';
  end if;
  if n = '' then n := 'Trilheiro'; end if;
  if not exists (select 1 from public.profiles) then
    insert into public.profiles(id,name,plan,targets,is_admin) values (new.id,n,s.owner_plan,s.owner_targets,true);
  else
    insert into public.profiles(id,name) values (new.id,n);
  end if;
  insert into public.ranking(user_id,name) values (new.id,n);
  return new;
end $$;
revoke all on function public.handle_new_user() from public, anon, authenticated;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.profiles where id = auth.uid() and is_admin) and (select count(*) from public.profiles) > 1 then
    raise exception 'admin com usuarios';
  end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- PAINEL DE ACESSOS: toda função confere no banco se quem chamou é o administrador.
create or replace function private.require_admin() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.profiles p join auth.users u on u.id = p.id
    where p.id = auth.uid() and p.is_admin) then raise exception 'somente administrador'; end if;
end $$;
create or replace function private.require_other(target uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_admin();
  if not exists (select 1 from public.profiles where id = target and not is_admin) then raise exception 'conta invalida'; end if;
end $$;
revoke all on function private.require_admin(), private.require_other(uuid) from public, anon, authenticated;

create or replace function public.needs_owner() returns boolean
language sql stable security definer set search_path = '' as $$ select not exists (select 1 from public.profiles) $$;

create or replace function public.admin_code() returns text
language plpgsql security definer set search_path = '' as $$
begin perform private.require_admin(); return (select invite_code from private.settings); end $$;

-- Não devolve peso, medidas, dores nem respostas.
create or replace function public.admin_list() returns table(id uuid, name text, email text, is_admin boolean, blocked boolean, created_at timestamptz, last_login timestamptz)
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_admin();
  return query select p.id, p.name, u.email::text, p.is_admin, coalesce(u.banned_until > now(), false), u.created_at, u.last_sign_in_at
    from public.profiles p join auth.users u on u.id = p.id order by p.is_admin desc, lower(p.name);
end $$;

create or replace function public.admin_password(target uuid, new_password text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_other(target);
  if new_password is null or char_length(new_password) < 8 or octet_length(new_password) > 72 then raise exception 'weak_password'; end if;
  update auth.users set encrypted_password = extensions.crypt(new_password, extensions.gen_salt('bf', 10)), updated_at = now() where auth.users.id = target;
  delete from auth.sessions where user_id = target;
end $$;

create or replace function public.admin_block(target uuid, block boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_other(target);
  update auth.users set banned_until = case when block then now() + interval '100 years' end where auth.users.id = target;
  if block then delete from auth.sessions where user_id = target; end if;
end $$;

create or replace function public.admin_delete(target uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin perform private.require_other(target); delete from auth.users where auth.users.id = target; end $$;

revoke all on function public.needs_owner(), public.admin_code(), public.admin_list(), public.admin_password(uuid,text), public.admin_block(uuid,boolean), public.admin_delete(uuid) from public, anon, authenticated;
grant execute on function public.needs_owner() to anon, authenticated;
grant execute on function public.admin_code(), public.admin_list(), public.admin_password(uuid,text), public.admin_block(uuid,boolean), public.admin_delete(uuid) to authenticated;
commit;

select invite_code as codigo_do_administrador from private.settings;
