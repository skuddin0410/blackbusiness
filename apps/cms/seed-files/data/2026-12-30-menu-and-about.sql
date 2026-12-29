begin;
-- menu: Women under Stories > People, Podcast under Stories > Watch & Listen, Magazine opens the archive here
insert into navigation_items_columns_links (_order,_parent_id,id,label,href)
  select 0, c.id, substr(md5('bb-women'),1,24), 'Women', '/category/business-woman-of-the-month/' from navigation_items_columns c join navigation_items i on i.id=c._parent_id where i.label='Stories' and c.heading='People';
update navigation_items_columns_links l set _order=case l.label when 'Interviews' then 1 when 'Black Entrepreneurs' then 2 when 'Women' then 3 else 4 end from navigation_items_columns c join navigation_items i on i.id=c._parent_id where l._parent_id=c.id and i.label='Stories' and c.heading='People';
update navigation_items_columns c set _order=3 from navigation_items i where i.id=c._parent_id and i.label='Stories' and c.heading='News & business';
insert into navigation_items_columns (_order,_parent_id,id,heading) select 2, id, substr(md5('bb-watch'),1,24), 'Watch & Listen' from navigation_items where label='Stories';
insert into navigation_items_columns_links (_order,_parent_id,id,label,href) values (1, substr(md5('bb-watch'),1,24), substr(md5('bb-podcast'),1,24), 'Podcast', '/podcast/');
delete from navigation_items where label in ('Women','Podcast');
update navigation_items set _order=case label when 'Stories' then 1 when 'Funding' then 2 when 'Grow' then 3 when 'Magazine' then 4 end;
update navigation_items set href='/magazine/' where label='Magazine';
update navigation_items_columns_links set href='/magazine/' where href='https://read.canadiansme.ca/?mag=black-business';
update navigation set updated_at=now();
-- About Us: introduction, then the magazine in the middle
update pages_blocks_text_image set _order=case title when 'Empowering Black Entrepreneurs Across Canada' then 1 when 'What is Black Business Magazine?' then 2 when 'Our Digital Magazine' then 4 else _order end where _parent_id=1;
update pages_blocks_magazine set _order=3 where _parent_id=1;
update _pages_v_blocks_text_image set _order=case title when 'Empowering Black Entrepreneurs Across Canada' then 1 when 'What is Black Business Magazine?' then 2 when 'Our Digital Magazine' then 4 else _order end where _parent_id=1;
update _pages_v_blocks_magazine set _order=3 where _parent_id=1;
update pages set updated_at=now() where id=1;
commit;
