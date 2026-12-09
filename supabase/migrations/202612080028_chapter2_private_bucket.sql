-- Chapter 2 pilot bucket: private by construction, no client storage policies.
-- Do not modify an existing bucket or silently convert a public bucket.
do $$
begin
 if exists(select 1 from storage.buckets where id='chapter-02') then
   raise exception 'chapter-02 already exists; inspect ownership and configuration first';
 end if;
 insert into storage.buckets(id,name,public) values ('chapter-02','chapter-02',false);
end;
$$;
