DELETE FROM AspNetUserRoles 
WHERE UserId IN (
    SELECT Id FROM AspNetUsers 
    WHERE NormalizedEmail != 'ADMIN@PLANTSSHOP.COM'
);

DELETE FROM AspNetUsers 
WHERE NormalizedEmail != 'ADMIN@PLANTSSHOP.COM';

SELECT COUNT(*) AS RemainingUsers FROM AspNetUsers;