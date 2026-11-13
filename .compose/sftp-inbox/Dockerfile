FROM alpine:3.24.3

RUN apk add --no-cache "openssh-server~10.3" "openssh-keygen~10.3" \
  && rm -f /etc/ssh/ssh_host_*

COPY sshd_config /etc/ssh/sshd_config
COPY entrypoint.sh /entrypoint.sh
RUN chmod 644 /etc/ssh/sshd_config && chmod 755 /entrypoint.sh

EXPOSE 22
VOLUME ["/etc/ssh/keys"]

ENTRYPOINT ["/entrypoint.sh"]
