{ pkgs, lib, config, utils, ... }:

with lib;

let
  cfg = config.services.aci-backend;
in
{
  options.services.aci-backend = {
    enable = mkOption {
      type = types.bool;
      default = false;
    };
    port = mkOption {
      type = types.port;
      default = 8000;
    };
  };

  config = mkIf cfg.enable {
    systemd.services.aci-backend = {
      description = "aci server";
      environment = {
        PORT = toString cfg.port;
      };
      serviceConfig = {
        Type = "simple";
        User = "aci";
        Group = "aci";
        DynamicUser = true;
        StateDirectory = "aci-backend";
        WorkingDirectory = "/var/lib/aci-backend";
        ExecStart = ''
          ${pkgs.aci-backend}/bin/app.py
        '';
      };
    };
  };
}
