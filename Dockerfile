FROM registry.group-ds.com/cloudladder/runtime:html-nginx-alpine

# 切换目录
WORKDIR /var/www

# 拷贝代码
COPY ./dist .


# 修改权限
RUN chown -R www-data:www-data /var/www/