{
  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs = { self, nixpkgs, flake-utils }:
    {
      overlays.default = final: prev: {
        inherit (self.packages.${prev.system}) aci-backend;
      };
      nixosModules.default = import ./nixos.nix;
    } // flake-utils.lib.eachDefaultSystem (system:
      let
        pkgs = import nixpkgs {
          inherit system;
        };
        dependencies = ps: with ps; [
          fastapi
          uvicorn
          aiohttp
          certifi
        ];
        devDependencies = ps: with ps; [
          fastapi
          uvicorn
          aiohttp
          certifi
          python-lsp-server
        ];
        version = self.shortRev or self.dirtyShortDev or "dirty-inputs";
      in
    {
      packages = {
        default = pkgs.python311Packages.buildPythonApplication {
          pname = "aci-backend";
          inherit version;
          propagatedBuildInputs = dependencies pkgs.python311Packages;
          src = ./backend;
        };

        aci-backend = self.packages.${system}.default;

        docker = pkgs.dockerTools.buildLayeredImage {
          name = self.packages.${system}.default.pname;
          tag = "latest";
          contents = [ self.packages.${system}.default pkgs.busybox pkgs.cacert ];
          config = {
            Cmd = [ "/bin/app.py" ];
            WorkingDir = "/state";
          };
        };

        extension = pkgs.stdenv.mkDerivation {
          name = "aci-extension.zip";
          inherit version;
          src = ./extension;
          phases = "installPhase";
          nativeBuildInputs = [ pkgs.zip ];
          installPhase = ''
          cd $src/
          zip -r $out *
          '';
        };
      };
      devShells.default = pkgs.mkShell {
        nativeBuildInputs = with pkgs; [
          (python311.withPackages devDependencies)
        ];
      };
    });
}
