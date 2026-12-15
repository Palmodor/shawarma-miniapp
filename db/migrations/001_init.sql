create table if not exists categories (
  id serial primary key,
  name text not null,
  sort int not null default 0,
  is_hidden boolean not null default false
);

create table if not exists menu_items (
  id serial primary key,
  category_id int not null references categories(id),
  name text not null,
  description text not null default '',
  photo_url text not null default '',
  price int not null check (price >= 0),
  is_available boolean not null default true,
  is_hidden boolean not null default false,
  sort int not null default 0
);

create table if not exists orders (
  id serial primary key,
  tg_user_id bigint not null,
  customer_name text not null default '',
  phone text not null,
  delivery_type text not null check (delivery_type in ('delivery', 'pickup')),
  address text,
  comment text not null default '',
  status text not null check (status in ('new', 'accepted', 'cooking', 'delivering', 'done', 'cancelled')),
  total int not null check (total >= 0),
  notify_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists order_items (
  id serial primary key,
  order_id int not null references orders(id) on delete cascade,
  item_id int not null references menu_items(id),
  name text not null,
  price int not null check (price >= 0),
  qty int not null check (qty > 0)
);

create index if not exists orders_tg_user_id_idx on orders(tg_user_id);
create index if not exists orders_status_idx on orders(status);
create index if not exists menu_items_category_id_idx on menu_items(category_id);
